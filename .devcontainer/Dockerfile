# Imagen base ligera sobre Debian 12 Bookworm
ARG BASE_IMAGE=mcr.microsoft.com/devcontainers/base:bookworm
FROM ${BASE_IMAGE}

LABEL org.opencontainers.image.title="epam-cloud-tools-dev" \
      org.opencontainers.image.description="Entorno DevContainer con Node.js, pnpm, Terraform, Ansible y Azure CLI" \
      org.opencontainers.image.version="1.4.0"

ENV DEBIAN_FRONTEND=noninteractive

USER root

# Dependencias base del sistema, SSH, Python/pipx y utilidades CLI
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
    git \
    curl \
    unzip \
    jq \
    gnupg \
    ca-certificates \
    apt-transport-https \
    lsb-release \
    openssh-client \
    sshpass \
    python3 \
    python3-pip \
    python3-venv \
    pipx \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Node.js LTS + pnpm
RUN curl -fsSL https://deb.nodesource.com/setup_lts.x | bash - \
 && apt-get update \
 && apt-get install -y --no-install-recommends nodejs \
 && npm install -g pnpm@latest \
 && npm cache clean --force \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Azure CLI (repositorio oficial APT de Microsoft)
RUN curl -sLS https://packages.microsoft.com/keys/microsoft.asc \
  | gpg --dearmor -o /usr/share/keyrings/microsoft-archive-keyring.gpg \
 && chmod go+r /usr/share/keyrings/microsoft-archive-keyring.gpg \
 && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/microsoft-archive-keyring.gpg] https://packages.microsoft.com/repos/azure-cli/ $(. /etc/os-release && echo $VERSION_CODENAME) main" \
  > /etc/apt/sources.list.d/azure-cli.list \
 && apt-get update \
 && apt-get install -y --no-install-recommends azure-cli \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Terraform (última versión desde el repositorio oficial APT de HashiCorp)
RUN curl -fsSL https://apt.releases.hashicorp.com/gpg \
  | gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg \
 && echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(. /etc/os-release && echo $VERSION_CODENAME) main" \
  > /etc/apt/sources.list.d/hashicorp.list \
 && apt-get update \
 && apt-get install -y --no-install-recommends terraform \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Directorios de trabajo, caché y SSH para el usuario 'vscode'
RUN mkdir -p \
      /workspaces \
      /home/vscode/.vscode-server \
      /home/vscode/.ssh \
      /home/vscode/.ansible \
      /home/vscode/.azure \
      /home/vscode/.cache/pip \
      /home/vscode/.terraform.d/plugin-cache \
 && chmod 700 /home/vscode/.ssh \
 && chown -R vscode:vscode /workspaces /home/vscode

ENV PIPX_HOME="/home/vscode/.local/share/pipx" \
    PIPX_BIN_DIR="/home/vscode/.local/bin" \
    ANSIBLE_HOME="/home/vscode/.ansible" \
    AZURE_CONFIG_DIR="/home/vscode/.azure" \
    TF_PLUGIN_CACHE_DIR="/home/vscode/.terraform.d/plugin-cache" \
    PATH="/home/vscode/.local/bin:${PATH}"

# Ansible más reciente + ansible-lint con sus binarios expuestos en PATH
USER vscode
RUN pipx install --include-deps ansible \
 && pipx inject --include-apps ansible ansible-lint

WORKDIR /workspaces

USER vscode