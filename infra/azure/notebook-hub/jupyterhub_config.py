import os


def user_set(variable):
    return {value.strip() for value in os.environ.get(variable, "").split(",") if value.strip()}


domain = os.environ["JUPYTERHUB_DOMAIN"].strip()
allowed_users = user_set("JUPYTERHUB_ALLOWED_USERS")
admin_users = user_set("JUPYTERHUB_ADMIN_USERS")
crypt_key_hex = os.environ["JUPYTERHUB_CRYPT_KEY"].strip()

if not domain:
    raise RuntimeError("JUPYTERHUB_DOMAIN must be set")
if not allowed_users or not admin_users:
    raise RuntimeError("Set an explicit GitHub user allowlist and at least one admin user")
if not admin_users.issubset(allowed_users):
    raise RuntimeError("Every JupyterHub admin must also appear in JUPYTERHUB_ALLOWED_USERS")
if len(crypt_key_hex) != 64:
    raise RuntimeError("JUPYTERHUB_CRYPT_KEY must be 32 random bytes encoded as 64 hex characters")

c = get_config()  # noqa: F821 - supplied by JupyterHub's config loader
c.JupyterHub.bind_url = "http://:8000"
c.JupyterHub.hub_ip = "0.0.0.0"
c.JupyterHub.hub_connect_url = "http://hub:8081"
c.JupyterHub.db_url = "sqlite:////srv/jupyterhub/jupyterhub.sqlite"
c.JupyterHub.cookie_secret_file = "/srv/jupyterhub/jupyterhub_cookie_secret"
c.JupyterHub.authenticator_class = "oauthenticator.github.GitHubOAuthenticator"
c.JupyterHub.active_server_limit = 1
c.JupyterHub.concurrent_spawn_limit = 1
c.CryptKeeper.keys = [bytes.fromhex(crypt_key_hex)]

c.GitHubOAuthenticator.client_id = os.environ["GITHUB_CLIENT_ID"]
c.GitHubOAuthenticator.client_secret = os.environ["GITHUB_CLIENT_SECRET"]
c.GitHubOAuthenticator.oauth_callback_url = f"https://{domain}/hub/oauth_callback"
c.GitHubOAuthenticator.allowed_users = allowed_users
c.GitHubOAuthenticator.admin_users = admin_users
c.GitHubOAuthenticator.allow_all = False
c.GitHubOAuthenticator.scope = ["read:user"]

c.JupyterHub.spawner_class = "dockerspawner.DockerSpawner"
c.DockerSpawner.image = "thesis-notebook-singleuser:local"
c.DockerSpawner.name_template = "thesis-notebook-{username}"
c.DockerSpawner.network_name = "thesis-notebook-hub"
c.DockerSpawner.use_internal_ip = True
c.DockerSpawner.volumes = {"thesis-notebook-user-{username}": "/home/jovyan/work"}
c.DockerSpawner.notebook_dir = "/home/jovyan"
c.DockerSpawner.remove = True
c.DockerSpawner.mem_limit = "2G"
c.DockerSpawner.cpu_limit = 1.0
c.Spawner.default_url = "/lab/tree/reference/03-main-thesis-lab.ipynb"
c.Spawner.start_timeout = 300
c.Spawner.http_timeout = 120
