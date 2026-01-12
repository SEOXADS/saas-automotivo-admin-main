# Deploy - Admin SaaS WebCarros

Este documento contém todas as instruções para o deploy do Admin SaaS em produção.

## 🏗️ Arquitetura da Aplicação

Este admin frontend segue a arquitetura recomendada:

```
[Admin Frontend] → [API Backend] → [MySQL Database]
     ↓                ↓               ↓
www.saas.webcarros   api.webcarros   MySQL Server
```

**IMPORTANTE**: O admin **NÃO** se conecta diretamente ao banco MySQL. Toda comunicação é feita através da API backend em `https://www.api.webcarros.app.br/`.

### ✅ Vantagens desta arquitetura:
- **Segurança**: Frontend não tem credenciais do banco
- **Centralização**: Toda lógica de negócio fica na API
- **Escalabilidade**: Mais fácil escalar e manter
- **Auditoria**: Logs centralizados na API

## 🚀 Configuração Inicial

### 1. Variáveis de Ambiente

Copie o arquivo de exemplo e configure as variáveis:

```bash
cp .env.example .env
```

Configure as seguintes variáveis obrigatórias:

```env
# Docker Configuration
DOCKER_USERNAME=deveseopara

# API Configuration
NEXT_PUBLIC_API_URL=https://www.api.webcarros.app.br/
NEXT_PUBLIC_API_TIMEOUT=30000

# Authentication
JWT_SECRET=sua_chave_secreta_jwt_super_segura
SESSION_SECRET=sua_chave_secreta_session_super_segura
```

### 2. Secrets do GitHub Actions

Configure os seguintes secrets no GitHub:

- `DOCKER_USERNAME`: Seu usuário do Docker Hub
- `DOCKER_PASSWORD`: Sua senha/token do Docker Hub
- `SERVER_HOST`: IP do servidor de produção
- `SERVER_USER`: Usuário SSH do servidor
- `SERVER_SSH_KEY`: Chave privada SSH para acesso ao servidor
- `SERVER_PORT`: Porta SSH (geralmente 22)
- `SLACK_WEBHOOK`: (Opcional) Webhook do Slack para notificações

## 🐳 Docker Swarm Setup

### 1. Rede Traefik

Certifique-se de que a rede do Traefik existe:

```bash
docker network create --driver=overlay traefik-public
```

### 2. Deploy Manual

Para deploy manual, use o script fornecido:

```bash
# Usando usuário padrão (deveseopara)
./deploy.sh latest

# Ou especificando outro usuário
export DOCKER_USERNAME=seu_usuario_dockerhub
./deploy.sh latest
```

### 3. Deploy via Stack (RECOMENDADO)

Para deploy em produção, use a stack completa:

```bash
# Deploy da stack completa (automático com script)
./deploy-stack.sh

# Ou especificar nome da stack
./deploy-stack.sh minha-stack-admin

# Deploy manual
docker stack deploy -c docker-stack.yml porta-veiculos-admin

# Verificar status
docker stack services porta-veiculos-admin
docker service ps porta-veiculos-admin_porta-veiculos-admin
```

#### Configuração da Stack:

A stack inclui:
- ✅ **2 réplicas** para alta disponibilidade
- ✅ **Health check** automático
- ✅ **Rolling updates** com rollback automático
- ✅ **SSL automático** via Traefik + Let's Encrypt
- ✅ **Headers de segurança** configurados
- ✅ **Redirect** de `saas.webcarros.app.br` → `www.saas.webcarros.app.br`

## 🔄 CI/CD Automático

O deploy automático acontece quando você faz push para a branch `main`:

1. **Test**: Executa lint e build
2. **Build**: Constrói e envia a imagem para o Docker Hub
3. **Deploy**: Atualiza o serviço no Docker Swarm
4. **Notify**: Envia notificação para o Slack

### Workflow

```
Push to main → GitHub Actions → Build Image → Push to Docker Hub → Deploy to Server
```

## 🌐 Configuração do Traefik

O serviço será automaticamente configurado com:

- **URL**: https://www.saas.webcarros.app.br
- **SSL**: Certificado automático via Let's Encrypt
- **Load Balancer**: 2 réplicas
- **Health Check**: `/api/health`
- **Security Headers**: Configurados automaticamente

### Labels do Traefik

```yaml
labels:
  - "traefik.enable=true"
  - "traefik.http.routers.saas-admin.rule=Host(`www.saas.webcarros.app.br`)"
  - "traefik.http.routers.saas-admin.entrypoints=websecure"
  - "traefik.http.routers.saas-admin.tls=true"
  - "traefik.http.routers.saas-admin.tls.certresolver=letsencrypt"
```

## 📊 Monitoramento

### Health Check

O serviço inclui health check automático:

- **Endpoint**: `/api/health`
- **Intervalo**: 30 segundos
- **Timeout**: 10 segundos
- **Retries**: 3 tentativas

### Logs

Para visualizar logs:

```bash
# Logs do serviço
docker service logs -f saas-admin

# Logs de uma task específica
docker logs -f <container_id>
```

### Status do Serviço

```bash
# Verificar status
docker service inspect saas-admin

# Listar tasks
docker service ps saas-admin

# Verificar configuração do Traefik
docker service ps traefik
```

## 🔧 Troubleshooting

### Problemas Comuns

1. **Erro 502 Bad Gateway**
   - Verificar se o serviço está rodando: `docker service ps saas-admin`
   - Verificar health check: `curl -I https://www.saas.webcarros.app.br/api/health`

2. **SSL não funciona**
   - Verificar configuração do Traefik
   - Verificar se o domínio aponta para o servidor correto

3. **Deploy falha**
   - Verificar logs do GitHub Actions
   - Verificar se as secrets estão configuradas
   - Verificar acesso SSH ao servidor

### Comandos Úteis

```bash
# Forçar atualização do serviço
docker service update --force saas-admin

# Rollback para versão anterior
docker service rollback saas-admin

# Escalar serviço
docker service scale saas-admin=3

# Verificar imagens
docker images | grep porta-veiculos-admin

# Limpar imagens antigas
docker image prune -f
```

## 🔒 Segurança

### Headers de Segurança

O Traefik está configurado com headers de segurança:

- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security
- SSL Redirect automático

### Variáveis Sensíveis

- Nunca commite arquivos `.env`
- Use secrets do GitHub para informações sensíveis
- Rotate chaves regularmente

## 📝 Manutenção

### Backup

```bash
# Backup da configuração
docker config ls
docker secret ls

# Backup das imagens
docker save -o porta-veiculos-admin-backup.tar usuario/porta-veiculos-admin:latest
```

### Updates

Para atualizações do Next.js ou dependências:

1. Atualize o `package.json`
2. Faça commit na branch `main`
3. O CI/CD fará o deploy automático

### Rollback

```bash
# Rollback automático via Docker Swarm
docker service rollback saas-admin

# Ou especificar uma versão
docker service update --image usuario/porta-veiculos-admin:tag-anterior saas-admin
```
