#!/bin/bash

# Script de deploy da stack completa do Admin SaaS
# Uso: ./deploy-stack.sh [stack_name]

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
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

info() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] INFO: $1${NC}"
}

# Verificar se o Docker Swarm está ativo
if ! docker info --format '{{.Swarm.LocalNodeState}}' | grep -q active; then
    error "Docker Swarm não está ativo. Execute: docker swarm init"
fi

# Definir variáveis
STACK_NAME=${1:-porta-veiculos-admin}
COMPOSE_FILE="docker-stack.yml"

# Verificar se o arquivo de compose existe
if [ ! -f "$COMPOSE_FILE" ]; then
    error "Arquivo $COMPOSE_FILE não encontrado."
fi

log "Iniciando deploy da stack: $STACK_NAME"

# Verificar se a stack já existe
if docker stack ls | grep -q "$STACK_NAME"; then
    warn "Stack $STACK_NAME já existe. Será atualizada."

    # Mostrar serviços atuais
    info "Serviços atuais da stack:"
    docker stack services "$STACK_NAME"

    echo ""
    read -p "Deseja continuar com a atualização? (y/N): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log "Deploy cancelado pelo usuário."
        exit 0
    fi
else
    info "Nova stack será criada: $STACK_NAME"
fi

# Deploy da stack
log "Fazendo deploy da stack..."
docker stack deploy -c "$COMPOSE_FILE" "$STACK_NAME"

if [ $? -eq 0 ]; then
    log "Stack deployada com sucesso!"
else
    error "Falha no deploy da stack!"
fi

# Aguardar um pouco para os serviços iniciarem
sleep 5

# Mostrar status dos serviços
log "Status dos serviços:"
docker stack services "$STACK_NAME"

echo ""
log "Tasks dos serviços:"
docker service ps "${STACK_NAME}_porta-veiculos-admin" --no-trunc

# Mostrar logs dos últimos 20 segundos
echo ""
log "Logs recentes (últimos 20 segundos):"
docker service logs --since 20s "${STACK_NAME}_porta-veiculos-admin" --tail 10

# Verificar health check
echo ""
info "Aguardando health check..."
sleep 30

# Tentar acessar o endpoint de health
log "Testando endpoint de health..."
if command -v curl > /dev/null; then
    if curl -f -s https://www.saas.webcarros.app.br/api/health > /dev/null; then
        log "✅ Health check passou! Serviço está respondendo."
    else
        warn "⚠️  Health check falhou. Verifique os logs."
    fi
else
    warn "curl não está disponível. Teste manualmente: https://www.saas.webcarros.app.br/api/health"
fi

echo ""
log "=============================================="
log "         DEPLOY CONCLUÍDO COM SUCESSO!"
log "=============================================="
log "Stack: $STACK_NAME"
log "URL: https://www.saas.webcarros.app.br"
log "Health Check: https://www.saas.webcarros.app.br/api/health"
log "=============================================="

echo ""
info "Comandos úteis:"
echo "  - Ver serviços: docker stack services $STACK_NAME"
echo "  - Ver logs: docker service logs ${STACK_NAME}_porta-veiculos-admin -f"
echo "  - Escalar: docker service scale ${STACK_NAME}_porta-veiculos-admin=3"
echo "  - Remover stack: docker stack rm $STACK_NAME"
