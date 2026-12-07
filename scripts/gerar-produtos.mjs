// Busca os produtos no Olist ERP (Tiny), API v2, e gera produtos.html e produtos.xml.
// Uso:  TINY_TOKEN=xxxx node scripts/gerar-produtos.mjs
// Teste sem a chave:  node scripts/gerar-produtos.mjs --exemplo scripts/exemplo-tiny.json
// Variáveis opcionais: MAX_PRODUTOS (limite, padrão sem limite), SITE (padrão https://www.maismaquiagem.com.br)
import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = (process.env.SITE || 'https://www.maismaquiagem.com.br').replace(/\/$/, '');
const WHATS = '5516988149629';
const API = 'https://api.tiny.com.br/api2';
const PAUSA_MS = 2100; // a API v2 do Tiny limita as chamadas por minuto
const LOJA = 'Perfumaria Mais Maquiagem';

const esperar = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function tiny(metodo, params = {}) {
  const corpo = new URLSearchParams({ token: process.env.TINY_TOKEN, formato: 'json', ...params });
  for (let tentativa = 1; tentativa <= 4; tentativa++) {
    await esperar(PAUSA_MS);
    const r = await fetch(`${API}/${metodo}.php`, { method: 'POST', body: corpo });
    const j = await r.json().catch(() => ({}));
    const ret = j.retorno || {};
    if (ret.status === 'OK') return ret;
    const erro = JSON.stringify(ret.erros || ret.status || r.status);
    // código 6 = limite de chamadas excedido: espera e tenta de novo
    if (String(ret.codigo_erro) === '6' || r.status === 429) { await esperar(60000); continue; }
    // código 20 = a pesquisa não retornou registros
    if (String(ret.codigo_erro) === '20') return { produtos: [], numero_paginas: 0 };
    throw new Error(`Tiny ${metodo}: ${erro}`);
  }
  throw new Error(`Tiny ${metodo}: limite de chamadas excedido`);
}

async function buscarNoTiny() {
  if (!process.env.TINY_TOKEN) throw new Error('Defina TINY_TOKEN (chave da API do Tiny).');
  const max = parseInt(process.env.MAX_PRODUTOS || '0', 10) || Infinity;
  const lista = [];
  for (let pagina = 1; ; pagina++) {
    const ret = await tiny('produtos.pesquisa', { situacao: 'A', pagina });
    for (const { produto } of ret.produtos || []) lista.push(produto);
    if (pagina >= (ret.numero_paginas || 1) || lista.length >= max) break;
  }
  const produtos = [];
  for (const resumo of lista.slice(0, max)) {
    if (resumo.tipoVariacao === 'P') continue; // produto "pai" de variações: entram as variações
    const { produto } = await tiny('produto.obter', { id: resumo.id });
    let saldo = 0;
    try { saldo = num((await tiny('produto.obter.estoque', { id: resumo.id })).produto?.saldo); } catch (e) { console.warn(e.message); }
    produtos.push({ ...produto, saldo });
  }
  return produtos;
}

function normalizar(p) {
  const preco = num(p.preco);
  const promo = num(p.preco_promocional);
  const imagens = (p.anexos || []).map(a => (typeof a === 'string' ? a : a.anexo)).filter(Boolean);
  const imagensExternas = (p.imagens_externas || []).map(i => i.imagem_externa?.url).filter(Boolean);
  const sku = p.codigo || String(p.id);
  return {
    id: String(p.id), sku, ancora: 'p-' + slug(sku),
    nome: p.nome, marca: p.marca || '', categoria: p.categoria || '',
    descricao: (p.descricao_complementar || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    gtin: (p.gtin || '').replace(/\D/g, ''),
    imagem: imagens[0] || imagensExternas[0] || '',
    preco, precoVenda: promo > 0 && promo < preco ? promo : preco,
    emEstoque: num(p.saldo) > 0,
  };
}

function paginaHtml(itens) {
  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: `Produtos da ${LOJA}`,
    itemListElement: itens.map((p, i) => ({
      '@type': 'ListItem', position: i + 1, item: {
        '@type': 'Product', sku: p.sku, name: p.nome,
        ...(p.gtin && { gtin: p.gtin }), ...(p.marca && { brand: { '@type': 'Brand', name: p.marca } }),
        ...(p.categoria && { category: p.categoria }), ...(p.imagem && { image: p.imagem }),
        ...(p.descricao && { description: p.descricao.slice(0, 500) }),
        offers: {
          '@type': 'Offer', price: p.precoVenda.toFixed(2), priceCurrency: 'BRL',
          availability: `https://schema.org/${p.emEstoque ? 'InStock' : 'OutOfStock'}`,
          itemCondition: 'https://schema.org/NewCondition', url: `${SITE}/produtos.html#${p.ancora}`,
          seller: { '@id': `${SITE}/#loja` },
        },
      },
    })),
  };
  const cards = itens.map(p => `    <div class="card produto" id="${p.ancora}">
      ${p.imagem ? `<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy" style="aspect-ratio:1;object-fit:contain;width:100%;margin-bottom:12px">` : ''}
      <h3>${esc(p.nome)}</h3>
      <p>${p.marca ? `Marca: ${esc(p.marca)} · ` : ''}Código ${esc(p.sku)}</p>
      <p><strong style="color:var(--tinta)">${brl(p.precoVenda)}</strong>${p.precoVenda < p.preco ? ` <s>${brl(p.preco)}</s>` : ''} · ${p.emEstoque ? 'Em estoque' : 'Esgotado'}</p>
      <p style="margin-top:12px"><a class="btn" href="https://wa.me/${WHATS}?text=${encodeURIComponent(`Olá! Quero o produto ${p.nome} (código ${p.sku})`)}">Pedir pelo WhatsApp</a></p>
    </div>`).join('\n');
  const hoje = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Produtos — ${LOJA}, Pitangueiras-SP</title>
<meta name="description" content="Perfumes, maquiagem, skincare, cabelos e corpo e banho à venda na ${LOJA}, em Pitangueiras-SP. Preços, estoque e pedido pelo WhatsApp, com entrega em Pitangueiras e Sertãozinho.">
<link rel="canonical" href="${SITE}/produtos.html">
<link rel="stylesheet" href="/assets/style.css">
<!-- Página gerada automaticamente a partir do Olist ERP (Tiny). Não edite à mão: altere o produto no Tiny. -->
<script type="application/ld+json">
${JSON.stringify(ld, null, 1)}
</script>
</head>
<body>
<header><div class="wrap">
  <a class="logo" href="/">Mais <span>Maquiagem</span></a>
  <nav><a href="/produtos.html">Produtos</a><a href="/blog/">Blog</a><a href="/#loja">A loja</a><a href="/#duvidas">Dúvidas</a></nav>
</div></header>
<main><section><div class="wrap">
  <h1>Produtos</h1>
  <p class="sub">Preços e estoque atualizados em ${hoje}. Valem na loja da Rua São Paulo, 79, e para pedidos pelo WhatsApp, com entrega em Pitangueiras e Sertãozinho.</p>
  <div class="grid">
${cards}
  </div>
</div></section></main>
<footer><div class="wrap"><strong>${LOJA}</strong> — Rua São Paulo, 79, Centro, Pitangueiras-SP · <a href="https://wa.me/${WHATS}">WhatsApp (16) 98814-9629</a></div></footer>
</body></html>
`;
}

function feedXml(itens) {
  const linhas = itens.filter(p => p.imagem).map(p => `  <item>
    <g:id>${esc(p.sku)}</g:id>
    <g:title>${esc(p.nome)}</g:title>
    <g:description>${esc(p.descricao || p.nome)}</g:description>
    <g:link>${SITE}/produtos.html#${p.ancora}</g:link>
    <g:image_link>${esc(p.imagem)}</g:image_link>
    ${p.marca ? `<g:brand>${esc(p.marca)}</g:brand>` : '<g:identifier_exists>no</g:identifier_exists>'}
    ${p.gtin ? `<g:gtin>${p.gtin}</g:gtin>` : ''}
    <g:condition>new</g:condition>
    <g:availability>${p.emEstoque ? 'in_stock' : 'out_of_stock'}</g:availability>
    <g:price>${p.preco.toFixed(2)} BRL</g:price>
    ${p.precoVenda < p.preco ? `<g:sale_price>${p.precoVenda.toFixed(2)} BRL</g:sale_price>` : ''}
    ${p.categoria ? `<g:product_type>${esc(p.categoria)}</g:product_type>` : ''}
  </item>`.replace(/\n\s*\n/g, '\n')).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Feed gerado automaticamente a partir do Olist ERP (Tiny), no formato do Google Merchant Center. -->
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>${LOJA}</title>
  <link>${SITE}/</link>
  <description>Perfumes, maquiagem e cosméticos em Pitangueiras-SP</description>
${linhas}
</channel>
</rss>
`;
}

const i = process.argv.indexOf('--exemplo');
const brutos = i > -1 ? JSON.parse(readFileSync(process.argv[i + 1], 'utf8')) : await buscarNoTiny();
const itens = brutos.map(normalizar).filter(p => p.nome && p.precoVenda > 0)
  .sort((a, b) => (b.emEstoque - a.emEstoque) || a.nome.localeCompare(b.nome, 'pt-BR'));
if (!itens.length) throw new Error('Nenhum produto ativo com preço veio do Tiny; nada foi alterado.');
writeFileSync(join(RAIZ, 'produtos.html'), paginaHtml(itens));
writeFileSync(join(RAIZ, 'produtos.xml'), feedXml(itens));
console.log(`${itens.length} produtos gerados (${itens.filter(p => p.emEstoque).length} em estoque).`);
