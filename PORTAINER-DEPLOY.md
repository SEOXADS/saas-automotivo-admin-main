# 🚀 Deploy no Portainer - Admin SaaS

## 📋 Passo a Passo Completo

### 1. Acesse o Portainer
- Entre no seu Portainer: `https://seu-portainer.com`
- Navegue para **Stacks** no menu lateral

### 2. Criar Nova Stack
- Clique em **+ Add stack**
- Nome da stack: `porta-veiculos-admin`
- Método: **Web editor**

### 3. Cole o Código da Stack
Copie e cole o conteúdo do arquivo `portainer-stack.yml`:

```yaml
version: '3.8'

services:
  porta-veiculos-admin:
    image: deveseopara/porta-veiculos-admin:latest
    environment:
      TZ: America/Sao_Paulo
      NODE_ENV: production
      PORT: 3000
      HOSTNAME: 0.0.0.0

      # API Configuration
      NEXT_PUBLIC_API_URL: https://www.api.webcarros.app.br/
      NEXT_PUBLIC_API_TIMEOUT: 30000

      # Authentication (usar o mesmo JWT do backend)
      JWT_SECRET: w4KfNt/6TamsKiJT3iWwwtI+sFfmzalemT0e+8uXCOQjOFIuVprDk2g2lBaWEjvXWVMGMgJXVWC6GSW8p6kW/w==
      SESSION_SECRET: sua_chave_secreta_session_super_segura_aqui_32_chars

      # Upload/Storage (opcional)
      NEXT_PUBLIC_UPLOAD_URL: https://uploads.webcarros.app.br
      NEXT_PUBLIC_MAX_FILE_SIZE: 10485760

    deploy:
      mode: replicated
      replicas: 2
      placement:
        constraints:
          - node.role == manager
        preferences:
          - spread: node.id
      restart_policy:
        condition: on-failure
        delay: 10s
        max_attempts: 5
        window: 120s
      update_config:
        parallelism: 1
        delay: 15s
        failure_action: rollback
        monitor: 60s
        max_failure_ratio: 0.3
      rollback_config:
        parallelism: 1
        delay: 10s
        monitor: 60s
      labels:
        # Traefik Labels
        - traefik.enable=true
        - traefik.docker.network=traefik_public

        # Main router
        - traefik.http.routers.porta-veiculos-admin.rule=Host(`www.saas.webcarros.app.br`)
        - traefik.http.routers.porta-veiculos-admin.entrypoints=websecure
        - traefik.http.routers.porta-veiculos-admin.tls=true
        - traefik.http.routers.porta-veiculos-admin.tls.certresolver=le
        - traefik.http.routers.porta-veiculos-admin.service=porta-veiculos-admin

        # Service config
        - traefik.http.services.porta-veiculos-admin.loadbalancer.server.port=3000
        - traefik.http.services.porta-veiculos-admin.loadbalancer.healthcheck.path=/api/health
        - traefik.http.services.porta-veiculos-admin.loadbalancer.healthcheck.interval=30s
        - traefik.http.services.porta-veiculos-admin.loadbalancer.healthcheck.timeout=5s

        # Security headers middleware
        - traefik.http.routers.porta-veiculos-admin.middlewares=admin-security
        - traefik.http.middlewares.admin-security.headers.frameDeny=true
        - traefik.http.middlewares.admin-security.headers.sslRedirect=true
        - traefik.http.middlewares.admin-security.headers.browserXSSFilter=true
        - traefik.http.middlewares.admin-security.headers.contentTypeNosniff=true
        - traefik.http.middlewares.admin-security.headers.forceSTSHeader=true
        - traefik.http.middlewares.admin-security.headers.stsIncludeSubdomains=true
        - traefik.http.middlewares.admin-security.headers.stsPreload=true
        - traefik.http.middlewares.admin-security.headers.stsSeconds=31536000
        - traefik.http.middlewares.admin-security.headers.referrerPolicy=strict-origin-when-cross-origin

        # Optional redirect from non-www to www
        - traefik.http.routers.admin-redirect.rule=Host(`saas.webcarros.app.br`)
        - traefik.http.routers.admin-redirect.entrypoints=websecure
        - traefik.http.routers.admin-redirect.tls=true
        - traefik.http.routers.admin-redirect.tls.certresolver=le
        - traefik.http.routers.admin-redirect.middlewares=admin-redirect-www
        - traefik.http.middlewares.admin-redirect-www.redirectregex.regex=^https://saas.webcarros.app.br/(.*)
        - traefik.http.middlewares.admin-redirect-www.redirectregex.replacement=https://www.saas.webcarros.app.br/$${1}
        - traefik.http.middlewares.admin-redirect-www.redirectregex.permanent=true

    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000/api/health", "||", "exit", "1"]
      interval: 30s
      timeout: 15s
      retries: 5
      start_period: 60s

    networks:
      - traefik_public

networks:
  traefik_public:
    external: true
```

### 4. Configurações do Deploy
- ✅ **Auto-pull**: Marque "Re-pull image and redeploy"
- ✅ **Prune services**: Marque para limpar serviços não utilizados

### 5. Deploy da Stack
- Clique em **Deploy the stack**
- Aguarde o Portainer fazer o deploy (1-2 minutos)

## 📊 Monitoramento no Portainer

### Verificar Status
1. Vá em **Stacks** → `porta-veiculos-admin`
2. Visualize os serviços rodando
3. Clique no serviço para ver detalhes

### Verificar Logs
1. **Stacks** → `porta-veiculos-admin`
2. Clique no serviço
3. Vá na aba **Logs**
4. Ative **Auto-refresh** para acompanhar em tempo real

### Health Check
- O Portainer mostrará o status de saúde automaticamente
- Verde = Healthy ✅
- Vermelho = Unhealthy ❌

## 🔄 Atualização da Stack

### Quando houver nova versão:
1. Vá em **Stacks** → `porta-veiculos-admin`
2. Clique em **Editor**
3. Clique em **Update the stack**
4. Marque **Re-pull image**
5. Clique em **Update**

### Rolling Update Automático:
- O Portainer fará update sem downtime
- 1 container por vez
- Rollback automático em caso de erro

## 🌐 URLs de Acesso

- **Admin**: https://www.saas.webcarros.app.br
- **Health Check**: https://www.saas.webcarros.app.br/api/health
- **Redirect**: https://saas.webcarros.app.br → https://www.saas.webcarros.app.br

## 🛠️ Comandos Úteis no Portainer

### Escalar Serviço:
1. **Stacks** → `porta-veiculos-admin`
2. Clique no serviço
3. **Scale service** → altere o número de réplicas

### Reiniciar Serviço:
1. **Stacks** → `porta-veiculos-admin`
2. Clique no serviço
3. **Update service** → **Update**

### Ver Tasks/Containers:
1. **Stacks** → `porta-veiculos-admin`
2. Clique no serviço
3. Aba **Tasks** mostra todas as instâncias

## ✅ Checklist Pós-Deploy

- [ ] Stack deployada com sucesso no Portainer
- [ ] 2 réplicas rodando (verde no Portainer)
- [ ] Health check passando
- [ ] URL https://www.saas.webcarros.app.br acessível
- [ ] SSL funcionando (certificado válido)
- [ ] Logs sem erros críticos

## 🆘 Troubleshooting

### Stack não inicia:
- Verificar se a rede `traefik_public` existe
- Confirmar se a imagem `deveseopara/porta-veiculos-admin:latest` existe

### Health check falhando:
- Verificar logs do container
- Confirmar se a porta 3000 está respondendo

### SSL não funciona:
- Verificar configuração do Traefik
- Confirmar DNS apontando para o servidor

### 502 Bad Gateway:
- Verificar se o serviço está rodando
- Verificar health check do load balancer

---

**🎉 Pronto! Sua stack estará rodando automaticamente no Portainer!**
