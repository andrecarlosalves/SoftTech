# Painel SoftTech (admin.iasofttech.com.br)

Área restrita de gestão de clientes: cadastro, serviços, cobranças, mensalidades, histórico e faturamento com filtros.
O código fica em `admin/` e é publicado como um **segundo site** dentro do mesmo projeto Firebase (`softtech-site`).

## Como funciona

| Parte | Onde |
| --- | --- |
| Telas | `admin/index.html`, `admin/css/admin.css`, `admin/js/app.js` |
| Dados | Cloud Firestore, coleções `clientes`, `servicos`, `cobrancas`, `historico`, `config` (chave Pix) |
| Login | Firebase Authentication com Google |
| Quem pode entrar | Só contas com documento em `admins/{uid}` (regras em `firestore.rules`) |
| Configuração do Firebase | `admin/js/config.js` (valores públicos, não são senha) |

Enquanto `apiKey` em `admin/js/config.js` estiver vazio, o painel abre em **modo demonstração**, com dados fictícios guardados só no navegador.

Para testar no computador: `cd admin && python3 -m http.server 8001` e abra http://localhost:8001

## Configuração única no Console do Firebase

Tudo em https://console.firebase.google.com, projeto **SoftTech-Site**.

1. **Criar o site do painel.** Hosting → *Adicionar outro site* → nome `softtech-admin`. Se o nome estiver ocupado, escolha outro e troque em `.firebaserc`.
2. **Ligar o login com Google.** Authentication → *Começar* → Método de login → Google → Ativar → e-mail de suporte → Salvar.
   Em Authentication → Configurações → Domínios autorizados, adicionar `admin.iasofttech.com.br`.
3. **Criar o banco.** Firestore Database → *Criar banco de dados* → modo de produção → local `southamerica-east1 (São Paulo)`.
4. **Colar as regras.** Firestore → Regras → apagar o que estiver lá → colar o conteúdo de `firestore.rules` → Publicar.
5. **Registrar o app web.** Configurações do projeto (engrenagem) → Seus apps → ícone `</>` → apelido "Painel" → Registrar.
   Copiar os valores de `firebaseConfig` para `admin/js/config.js`.
6. **Liberar o seu login.** Abra o painel e entre com a sua conta Google. Vai aparecer "Acesso não liberado" e um **ID**.
   No Firestore → *Iniciar coleção* → ID da coleção `admins` → ID do documento = esse ID → campo `nome` (texto) = seu nome → Salvar. Recarregue o painel.
7. **Endereço próprio.** Hosting → site `softtech-admin` → *Adicionar domínio personalizado* → `admin.iasofttech.com.br`.
   Criar no registro.br (DNS) os registros que o Firebase mostrar.

## Recursos automáticos

- **Mensalidades:** no primeiro acesso de cada mês, o painel cria as cobranças das mensalidades ativas (serviços "Entregue" ou "Em manutenção").
- **Pix:** com a chave cadastrada em Ajustes, cada cobrança gera QR Code e Pix copia e cola (padrão BR Code do Banco Central), que também vai na mensagem de cobrança pelo WhatsApp.
- **Previsão:** a tela Início soma as cobranças já lançadas e as mensalidades previstas dos próximos 6 meses.

## Segurança

- Ninguém lê nem grava dados sem estar em `admins/`, mesmo conhecendo o endereço ou o código.
- Senhas e acessos de clientes **não** vão para o painel; use um gerenciador de senhas.
- Ative a verificação em duas etapas na conta Google do login.
- Baixe o backup em Ajustes → Backup uma vez por semana.
