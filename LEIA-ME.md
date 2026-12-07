# Perfumaria Mais Maquiagem: diagnóstico e site

## 1. O que aparece hoje na internet

| Onde | O que tem |
|---|---|
| Registro (Econodata) | MAIS MAQUIAGEM COMERCIO DE COSMETICOS LTDA, CNPJ 44.230.296/0001-02, Rua Leolino Cotrim, 264, Centro, Pitangueiras-SP. 5ª maior empresa de cosméticos da cidade no ranking deles |
| Facebook | facebook.com/maismaquiagemoficial, cerca de 388 curtidas, descrita como "loja virtual" |
| Site próprio | Não tem |
| Endereço | A loja mudou para a Rua São Paulo, 79. Na Receita já está atualizado, mas guias como a Econodata ainda mostram a Rua Leolino Cotrim, 264 |
| Perfil no Google (Maps) | "Perfumaria Mais maquiagem", verificado, R. São Paulo, 79, Centro, CEP 14750-067, nota 5,0 com 3 avaliações, WhatsApp e telefone (16) 98814-9629 |
| Avaliações, horário, telefone | Não aparecem em nenhum lugar |
| Nome antigo | A "Juju Beleza Perfumaria" (comprada em 2020 e renomeada) ainda aparece na internet com página própria no Facebook e em guias de empresas |

Na prática, uma IA (Google, ChatGPT, Gemini, Perplexity) que pesquisar "perfumaria em Pitangueiras" hoje não encontra telefone, horário, produtos nem avaliações da loja. Por isso ela não recomenda a loja.

## 2. O que fazer, por ordem

1. **Perfil da Empresa no Google** (business.google.com). É o que mais pesa.
   - Reivindicar ou criar o perfil com o nome exato "Perfumaria Mais Maquiagem".
   - Categoria principal "Perfumaria", secundárias "Loja de cosméticos" e "Loja de produtos de beleza".
   - Endereço, telefone/WhatsApp, horário (incluindo feriados), site, fotos da fachada e de dentro da loja.
   - Cadastrar produtos na aba "Produtos" e postar novidades pelo menos 1 vez por semana.
   - Pedir avaliação a cada cliente satisfeita (link curto do próprio perfil) e responder todas.
2. **Guias de empresas com endereço antigo** (Econodata, Solutudo, Diário Cidade, Apontador, Guia Mais): a Receita já está certa. Pedir a correção para a Rua São Paulo, 79, ou esperar que eles atualizem.
3. **Juntar a Juju Beleza com a Mais Maquiagem.** Hoje a internet trata as duas como lojas diferentes, e isso divide a força da loja.
   - **Google:** se existir um perfil "Juju Beleza" no Maps, não apague. Se você tiver acesso a ele, troque o nome para "Perfumaria Mais Maquiagem", assim as avaliações antigas continuam. Se existirem dois perfis, peça ao suporte do Google para juntar os dois, ou marque o da Juju como "fechado permanentemente". Se não tiver acesso, use "Sugerir uma edição" no Maps, opção "Mudou de nome".
   - **Facebook da Juju Beleza:** se for de vocês, renomeie a página para Mais Maquiagem ou junte as duas páginas (o Facebook permite juntar páginas do mesmo endereço). Se não der, faça um post fixado: "Agora somos Mais Maquiagem" com o link novo.
   - **Guias de empresas** (Solutudo, Diário Cidade, Apontador, Guia Mais): pedir a atualização do nome.
   - O site já diz "antiga Juju Beleza Perfumaria", nos dados para robôs, nas perguntas frequentes e no llms.txt. Assim, quem procurar pelo nome antigo também encontra a loja.
3. **Publicar o site** no domínio maismaquiagem.com.br (registro.br, cerca de R$ 40 por ano), hospedado de graça no GitHub Pages, já ligado ao Tiny. O passo a passo está na seção 5.
4. **Google Search Console**: cadastrar o site e enviar o sitemap.xml.
5. **Google Merchant Center**: cadastrar o feed produtos.xml e ligar ao Perfil da Empresa. Assim os produtos aparecem no Google Shopping, no "disponível na loja perto de você" e nos agentes de compra do Google.
6. **Bing Places e Bing Webmaster Tools**: o ChatGPT e o Copilot usam o índice do Bing.
7. **Apple Business Connect**: a Siri e o Apple Maps.
8. **Instagram e Facebook**: mesmo nome, endereço, telefone e link do site em todos. A IA confere se as informações batem.

## 3. O que o site já tem para o comércio agêntico

- HTML simples, sem depender de JavaScript, que qualquer robô consegue ler.
- Dados estruturados (schema.org) de loja, endereço, horário, pagamento, CNPJ, perguntas frequentes, produtos com preço e estoque, e posts do blog.
- `robots.txt` liberando os robôs do Google, Bing, ChatGPT, Claude e Perplexity.
- `llms.txt`: um resumo da loja escrito para IAs lerem.
- `produtos.xml`: feed de produtos no padrão Google Merchant.
- `sitemap.xml`.
- Blog com 2 artigos iniciais. O ideal é publicar 2 a 4 por mês respondendo perguntas reais de clientes, como "qual perfume dá de presente para mãe", "melhor protetor solar para pele oleosa" ou "kit de Natal até R$ 100".

## 4. Preencher antes de publicar

Procurar por `pendente` e `EXEMPLO` em todos os arquivos.

- [x] WhatsApp: (16) 98814-9629
- [x] Horário: segunda a sábado, das 9h às 18h
- [x] Instagram: @maismaquiagem.pitangueiras
- [x] Domínio: maismaquiagem.com.br (registrar no registro.br, se ainda não for de vocês)
- [x] Entrega: Pitangueiras e Sertãozinho (outras cidades retiram na loja)
- [ ] Trocar os 2 produtos EXEMPLO pelos reais, com foto, preço e código de barras (EAN)
- [ ] Tirar a marcação amarela (`class="pendente"`) depois de preencher

## 5. Integração com o Olist ERP (Tiny)

O site busca no Tiny, todo dia às 6h17, os produtos **ativos e com preço**: nome, marca, foto, preço, preço promocional, código de barras e estoque. Com isso ele gera a página de produtos e o feed do Google (`produtos.xml`). Produto sem estoque aparece como "Esgotado". Vocês cadastram e alteram tudo só no Tiny.

Arquivos: `scripts/gerar-produtos.mjs` (busca e gera as páginas) e `.github/workflows/publicar.yml` (agenda e publicação).

### Como ligar (uma vez só)
1. **Chave da API no Tiny:** procure "Token API" nas configurações do Tiny. Se não aparecer, o plano pode não incluir a API; nesse caso, peça ao suporte da Olist. **Não mande a chave por chat nem por e-mail.**
2. **GitHub** (gratuito): crie uma conta e um repositório vazio chamado `site-mais-maquiagem`. Pode me passar o nome, que eu envio os arquivos.
3. No repositório, vá em **Settings > Secrets and variables > Actions > New repository secret**. Nome: `TINY_TOKEN`; valor: a chave do Tiny. Ela fica guardada em segredo, nem eu vejo.
4. Em **Settings > Pages**, escolha **Source: GitHub Actions** e, em **Custom domain**, digite `www.maismaquiagem.com.br`.
5. **No registro.br** (DNS do domínio):
   - `www` → tipo CNAME → `SEU-USUARIO.github.io`
   - domínio sem www → tipo A → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
6. Na aba **Actions**, rode "Publicar site" (botão "Run workflow") para a primeira atualização.

### Para os produtos aparecerem bem no Google e nas IAs
- Foto em fundo branco: sem foto, o produto aparece no site, mas não entra no Google Shopping.
- Marca e código de barras (GTIN/EAN) preenchidos.
- "Descrição complementar" com 2 ou 3 frases: notas do perfume, tipo de pele, tamanho.
- Produto que não deve aparecer no site: deixe inativo no Tiny. Se precisar de outra regra, por exemplo esconder uma categoria, dá para ajustar.
