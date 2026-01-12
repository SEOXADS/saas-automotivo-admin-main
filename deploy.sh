#!/bin/bash

# Script de deploy manual para o Admin SaaS
# Uso: ./deploy.sh [tag]

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para logging
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING: $1${NC}"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}"
    exit 1
}

# Verificar se o Docker está rodando
if ! docker info > /dev/null 2>&1; then
    error "Docker não está rodando. Por favor, inicie o Docker primeiro."
fi

# Definir variáveis
TAG=${1:-latest}
DOCKER_USERNAME=${DOCKER_USERNAME:-deveseopara}
IMAGE_NAME="${DOCKER_USERNAME}/porta-veiculos-admin"
SERVICE_NAME="saas-admin"

log "Iniciando deploy do Admin SaaS..."
log "Imagem: ${IMAGE_NAME}:${TAG}"

# Build da imagem
log "Fazendo build da imagem Docker..."
docker build -t "${IMAGE_NAME}:${TAG}" .

# Push para o Docker Hub
log "Fazendo push para o Docker Hub..."
docker push "${IMAGE_NAME}:${TAG}"

# Verificar se o serviço existe no Swarm
if docker service inspect "$SERVICE_NAME" > /dev/null 2>&1; then
    log "Atualizando serviço existente: $SERVICE_NAME"
    docker service update --image "${IMAGE_NAME}:${TAG}" "$SERVICE_NAME"
else
    warn "Serviço $SERVICE_NAME não encontrado. Criando novo serviço..."

    # Verificar se o arquivo docker-compose.yml existe
    if [ ! -f "docker-compose.yml" ]; then
        error "Arquivo docker-compose.yml não encontrado."
    fi

    # Deploy usando docker stack
    log "Fazendo deploy do stack..."
    docker stack deploy -c docker-compose.yml saas-stack
fi

# Verificar status do serviço
log "Verificando status do serviço..."
sleep 5
docker service ps "$SERVICE_NAME" --no-trunc

log "Deploy concluído com sucesso!"
log "Acesse: https://www.saas.webcarros.app.br"

# Limpeza de imagens antigas
log "Limpando imagens antigas..."
docker image prune -f

log "✅ Deploy finalizado!"
