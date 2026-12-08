#!/usr/bin/env bash
set -euo pipefail

exec > >(tee -a /var/log/notebook-hub-cloud-init.log) 2>&1

apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io docker-compose-v2 git curl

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
systemctl enable --now ssh

echo "Notebook VM prepared. Configure the GitHub OAuth app and /srv/thesis notebook-hub .env before starting Docker Compose."
