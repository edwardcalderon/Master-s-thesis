#!/usr/bin/env bash
set -euo pipefail

exec > >(tee -a /var/log/notebook-hub-cloud-init.log) 2>&1

apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io docker-compose-v2 git curl python3

disk_device=/dev/disk/azure/scsi1/lun0
for attempt in $(seq 1 60); do
  [[ -b "$disk_device" ]] && break
  sleep 2
done
if [[ ! -b "$disk_device" ]]; then
  echo "Persistent workspace disk not found at $disk_device" >&2
  exit 1
fi

if ! blkid "$disk_device" >/dev/null 2>&1; then
  mkfs.ext4 -F "$disk_device"
fi

disk_uuid="$(blkid -s UUID -o value "$disk_device")"
mkdir -p /mnt/notebook-data
if ! grep -q "UUID=${disk_uuid} /mnt/notebook-data" /etc/fstab; then
  printf 'UUID=%s /mnt/notebook-data ext4 defaults,nofail 0 2\n' "$disk_uuid" >> /etc/fstab
fi
mount /mnt/notebook-data
mkdir -p /mnt/notebook-data/docker /mnt/notebook-data/hub /mnt/notebook-data/caddy-data /mnt/notebook-data/caddy-config
chmod 700 /mnt/notebook-data/hub

swap_file=/mnt/notebook-data/swapfile
if [[ ! -f "$swap_file" ]]; then
  fallocate -l 2G "$swap_file"
  chmod 0600 "$swap_file"
  mkswap "$swap_file"
fi
if ! grep -qF "$swap_file none swap" /etc/fstab; then
  printf '%s\n' "$swap_file none swap sw 0 0" >> /etc/fstab
fi
swapon --show=NAME --noheadings | grep -qF "$swap_file" || swapon "$swap_file"
printf '%s\n' 'vm.swappiness=10' >/etc/sysctl.d/99-thesis-notebook-hub.conf
sysctl --system

install -d -m 0755 /etc/docker
cat >/etc/docker/daemon.json <<'EOF'
{
  "data-root": "/mnt/notebook-data/docker",
  "log-driver": "local",
  "log-opts": {
    "max-size": "20m",
    "max-file": "3"
  }
}
EOF
install -d -m 0755 /etc/systemd/system/docker.service.d
cat >/etc/systemd/system/docker.service.d/notebook-data.conf <<'EOF'
[Unit]
RequiresMountsFor=/mnt/notebook-data
ConditionPathIsMountPoint=/mnt/notebook-data
EOF

systemctl daemon-reload
systemctl enable docker
systemctl restart docker

install -d -m 0700 /etc/thesis-notebook-hub
printf '%s\n' '__KEY_VAULT_NAME__' >/etc/thesis-notebook-hub/keyvault-name
chmod 0600 /etc/thesis-notebook-hub/keyvault-name

install -d -m 0755 /usr/local/sbin
cat >/usr/local/sbin/start-thesis-hub <<'THESIS_HUB_SCRIPT'
__START_HUB_SCRIPT__
THESIS_HUB_SCRIPT
chmod 0700 /usr/local/sbin/start-thesis-hub

systemctl disable --now ssh || true

echo "Notebook VM prepared. SSH is disabled; use Azure Run Command after storing Hub settings in Key Vault."
