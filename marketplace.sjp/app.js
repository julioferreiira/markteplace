const app = document.getElementById("app");

let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
let usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado")) || null;

let empresas = JSON.parse(localStorage.getItem("empresas")) || [
  {
    id: 1,
    nome: "Pizzaria Central",
    categoria: "Alimentação",
    descricao: "Pizzas artesanais feitas em forno a lenha com ingredientes selecionados.",
    historia: "Fundada em 2008 por uma família tradicional.",
    localizacao: "Rua Principal, 123 - Centro",
    likes: 12,
    avaliacoes: [5,4,5],
    comentarios: [],
    fotos: ["https://images.unsplash.com/photo-1601924582975-7e6d5f6e94f4"]
  },
  {
    id: 2,
    nome: "Studio Fit",
    categoria: "Fitness",
    descricao: "Academia completa com equipamentos modernos.",
    historia: "Desde 2015 promovendo saúde.",
    localizacao: "Av. Brasil, 450",
    likes: 8,
    avaliacoes: [4,4,5],
    comentarios: [],
    fotos: ["https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b"]
  },
  {
    id: 3,
    nome: "Distribuidora de Água Pura",
    categoria: "Águas",
    descricao: "Entrega rápida de galões e fardos.",
    historia: "Servindo a cidade há 10 anos.",
    localizacao: "Rua das Fontes, 500",
    likes: 20,
    avaliacoes: [5,5,5],
    comentarios: [],
    fotos: ["https://images.unsplash.com/photo-1548839140-29a749e1cf4d"]
  },
  {
    id: 4,
    nome: "Moda SJP",
    categoria: "Moda",
    descricao: "Roupas exclusivas e tendências.",
    historia: "Estilo no coração da cidade.",
    localizacao: "Rua do Comércio, 12",
    likes: 15,
    avaliacoes: [4,5,4],
    comentarios: [],
    fotos: ["https://images.unsplash.com/photo-1441986300917-64674bd600d8"]
  }
];

let categoriaAtiva = "Geral";
let currentPage = "home";
let ordenacaoAtiva = "recentes";


// ================= UTIL =================

function salvarUsuarios() {
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
}

function salvarSessao() {
  localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
}

function salvarEmpresas() {
  localStorage.setItem("empresas", JSON.stringify(empresas));
}

function sincronizarUsuario() {
  usuarios = usuarios.map(u =>
    u.id === usuarioLogado.id ? usuarioLogado : u
  );
  salvarUsuarios();
}

function mediaAvaliacoes(lista) {
  if (!lista.length) return 0;
  return lista.reduce((a,b)=>a+b,0) / lista.length;
}


// ================= NAVEGAÇÃO =================

function navigate(page) {
  currentPage = page;
  render();
}

function render() {
  if (currentPage === "home") renderHome();
  if (currentPage === "busca") renderBusca();
  if (currentPage === "favoritos") renderFavoritos();
  if (currentPage === "perfil") renderPerfil();
  if (currentPage === "ranking") renderRanking();
}


// ================= HOME =================

function renderHome() {

  const categorias = ["Geral", "Alimentação", "Fitness", "Moda", "Águas"];

  let listaFiltrada = categoriaAtiva === "Geral"
  ? [...empresas]
  : empresas.filter(e =>
      e.categoria.trim().toLowerCase() ===
      categoriaAtiva.trim().toLowerCase()
    );

  if (ordenacaoAtiva === "curtidas")
    listaFiltrada.sort((a,b)=>b.likes - a.likes);

  if (ordenacaoAtiva === "avaliacao")
    listaFiltrada.sort((a,b)=>
      mediaAvaliacoes(e.avaliacoes).toFixed(1)
    );

  if (ordenacaoAtiva === "recentes")
    listaFiltrada.sort((a,b)=>b.id - a.id);

  app.innerHTML = `
    <section class="hero-feed">
      <h1>ConectaSJP</h1>
      <p>Explorar Setores</p>
    </section>

    ${renderStories()}
    ${renderDestaques()}
    ${renderMaisCurtidas()}

    <div class="tabs-container">
      ${categorias.map(cat => `
        <button class="tab-btn ${categoriaAtiva === cat ? 'active' : ''}"
          onclick="mudarSetor('${cat}')">
          ${cat}
        </button>
      `).join("")}
    </div>

    <div style="text-align:center; padding:10px;">
      <select onchange="mudarOrdenacao(this.value)" style="padding:8px; border-radius:10px;">
        <option value="recentes">🆕 Mais Recentes</option>
        <option value="curtidas">🔥 Mais Curtidas</option>
        <option value="avaliacao">⭐ Melhor Avaliação</option>
      </select>
      <button class="btn" onclick="navigate('ranking')" style="margin-left:10px;">
        🏆 Ranking
      </button>
    </div>

    <div class="feed-container">
      ${listaFiltrada.map(e => cardFeed(e)).join("")}
    </div>
  `;
}

function mudarSetor(cat){
  categoriaAtiva = cat;
  renderHome();
}

function mudarOrdenacao(valor){
  ordenacaoAtiva = valor;
  renderHome();
}


// ================= SEÇÕES PREMIUM =================

function renderDestaques(){

  const destaques = [...empresas]
    .sort((a,b)=>b.likes-a.likes)
    .slice(0,5);

  return `
    <div style="padding:20px;">
      <h2>🔥 Em Alta</h2>
      <div style="display:flex; overflow-x:auto; gap:15px;">
        ${destaques.map(e=>`
          <div onclick="renderEmpresa(${e.id})"
            style="min-width:220px;height:140px;border-radius:20px;
            background-image:url('${e.fotos[0]}');
            background-size:cover;background-position:center;
            position:relative;cursor:pointer;">
            <div style="position:absolute;bottom:0;left:0;right:0;
              padding:15px;
              background:linear-gradient(to top,rgba(0,0,0,0.7),transparent);
              color:white;border-radius:0 0 20px 20px;">
              <strong>${e.nome}</strong>
              <p>❤️ ${e.likes}</p>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderMaisCurtidas(){

  const lista = categoriaAtiva === "Geral"
    ? [...empresas]
    : empresas.filter(e=>e.categoria===categoriaAtiva);

  const top = lista.sort((a,b)=>b.likes-a.likes).slice(0,3);

  return `
    <div style="padding:20px;">
      <h2>⭐ Mais Curtidas</h2>
      ${top.map(e=>`
        <div onclick="renderEmpresa(${e.id})"
          style="display:flex;align-items:center;gap:15px;
          margin-top:15px;padding:15px;border-radius:15px;
          background:var(--bg-card);cursor:pointer;">
          <img src="${e.fotos[0]}"
            style="width:60px;height:60px;border-radius:12px;object-fit:cover;">
          <div>
            <strong>${e.nome}</strong>
            <p>❤️ ${e.likes} curtidas</p>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}


// ================= CARD MODERNO =================

function cardFeed(e){

  const isFav = usuarioLogado && usuarioLogado.favoritos.includes(e.id);
  const media = mediaAvaliacoes(e.avaliacoes);

  return `
    <div class="feed-card" style="
      border-radius:25px;
      overflow:hidden;
      background:var(--bg-card);
      box-shadow:0 15px 40px rgba(0,0,0,0.15);
      margin-bottom:25px;
    ">

      <div style="position:relative;" onclick="renderEmpresa(${e.id})">
        <img src="${e.fotos[0]}" loading="lazy"
          style="height:220px;width:100%;object-fit:cover;">
        <div style="position:absolute;bottom:0;left:0;right:0;
          padding:15px;
          background:linear-gradient(to top,rgba(0,0,0,0.7),transparent);
          color:white;">
          <strong>${e.nome}</strong>
          <p>⭐ ${media} • ❤️ ${e.likes}</p>
        </div>
      </div>

      <div style="padding:15px;">
        <p>${e.descricao}</p>

        <div style="margin-top:10px; display:flex; gap:15px;">
          <button onclick="curtir(${e.id})">
            ${isFav ? "❤️ Curtido" : "🤍 Curtir"}
          </button>
          <button onclick="compartilharEmpresa('${e.nome}')">
            📤 Compartilhar
          </button>
        </div>
      </div>
    </div>
  `;
}


// ================= COMPARTILHAR =================

function compartilharEmpresa(nome){
  if(navigator.share){
    navigator.share({
      title:"ConectaSJP",
      text:`Confira ${nome} no ConectaSJP!`,
      url:window.location.href
    });
  }else{
    alert("Compartilhamento não suportado neste navegador.");
  }
}

function curtirNoFeed(id) {
  curtir(id);
  renderHome();
}


// ================= EMPRESA =================

function renderEmpresa(id) {

  const empresa = empresas.find(e => e.id === id);

  app.innerHTML = `
    <section class="hero small">
      <h1>${empresa.nome}</h1>
      <p>${empresa.categoria}</p>
    </section>

    <div style="padding:20px">

      <button class="btn" onclick="curtir(${empresa.id})">
        ❤️ ${empresa.likes} curtidas
      </button>

      <h3>⭐ Avaliação</h3>
      <p>Média: ${mediaAvaliacoes(empresa.avaliacoes)} (${empresa.avaliacoes.length} avaliações)</p>

      <div class="stars">
        ${[1,2,3,4,5].map(n =>
          `<i class="fas fa-star" onclick="avaliar(${empresa.id}, ${n})"></i>`
        ).join("")}
      </div>

      <h3>💬 Comentários</h3>

      <div>
        ${
          empresa.comentarios.length
            ? empresa.comentarios.map(c => `
                <div style="margin-bottom:10px;">
                  <strong>${c.usuario}</strong>
                  <p>${c.texto}</p>
                </div>
              `).join("")
            : "<p>Nenhum comentário ainda.</p>"
        }
      </div>

      <textarea id="novoComentario"
        placeholder="Escreva um comentário..."
        style="width:100%; padding:10px; border-radius:10px;"></textarea>

      <button class="btn"
        onclick="adicionarComentario(${empresa.id})">
        Comentar
      </button>

      <br><br>
      <button class="btn" onclick="navigate('home')">Voltar</button>

    </div>
  `;
}

function adicionarComentario(id) {

  if (!usuarioLogado)
    return alert("Faça login para comentar");

  const texto = document.getElementById("novoComentario").value;
  if (!texto) return alert("Digite algo");

  const empresa = empresas.find(e => e.id === id);

  empresa.comentarios.push({
    usuario: usuarioLogado.nome,
    texto
  });

  salvarEmpresas();
  renderEmpresa(id);
}


// ================= RANKING =================

function renderRanking() {

  const topCurtidas = [...empresas]
    .sort((a,b) => b.likes - a.likes)
    .slice(0,3);

  app.innerHTML = `
    <section class="hero-feed">
      <h1>🏆 Ranking da Cidade</h1>
    </section>

    <div class="feed-container">
      ${topCurtidas.map(e => cardFeed(e)).join("")}
    </div>

    <div style="text-align:center; margin:20px;">
      <button class="btn" onclick="navigate('home')">Voltar</button>
    </div>
  `;
}


// ================= BUSCA =================

function renderBusca() {
  app.innerHTML = `
    <section class="hero-feed" style="padding: 20px;">
      <h1 style="font-size: 1.5rem;">O que você procura hoje?</h1>
      <div style="position: relative; margin-top: 15px;">
        <i class="fas fa-search" style="position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: #6366f1;"></i>
        <input 
          type="text" 
          id="inputBusca" 
          placeholder="Pizzarias, Academias, Roupas..." 
          oninput="filtrarBusca()"
          style="width:100%; padding: 15px 15px 15px 45px; border-radius: 30px; border: none; box-shadow: var(--shadow); outline: none;"
        >
      </div>
    </section>
    <div class="feed-container" id="resultadoBusca">
       <p style="text-align:center; padding:50px; opacity:0.6;">Digite algo para começar a explorar...</p>
    </div>
  `;
}

function filtrarBusca() {

  const termo = document.getElementById("inputBusca").value.toLowerCase();

  const resultados = empresas.filter(e =>
    e.nome.toLowerCase().includes(termo) ||
    e.categoria.toLowerCase().includes(termo) ||
    e.descricao.toLowerCase().includes(termo)
  );

  const container = document.getElementById("resultadoBusca");

  container.innerHTML = resultados.length
    ? resultados.map(e => cardFeed(e)).join("")
    : "<p style='padding:20px'>Nenhum resultado encontrado.</p>";
}



 



// ================= INTERAÇÕES =================

function curtir(id) {
  if (!usuarioLogado) return alert("Faça login para curtir");

  const empresa = empresas.find(e => e.id === id);
  const index = usuarioLogado.favoritos.indexOf(id);

  if (index === -1) {
    usuarioLogado.favoritos.push(id);
    empresa.likes++;
  } else {
    usuarioLogado.favoritos.splice(index, 1);
    empresa.likes--;
  }

  salvarSessao();
  sincronizarUsuario();
  salvarEmpresas();

  // Se estiver na página da empresa, re-renderiza ela. Se não, o renderHome cuidará disso.
  if (currentPage === "home") renderHome();
  else if (currentPage === "favoritos") renderFavoritos();
  else renderEmpresa(id);
}

function avaliar(id, nota) {

  if (!usuarioLogado) return alert("Faça login para avaliar");

  const empresa = empresas.find(e => e.id === id);

  if (usuarioLogado.avaliacoes[id])
    return alert("Você já avaliou");

  empresa.avaliacoes.push(nota);
  usuarioLogado.avaliacoes[id] = nota;

  salvarSessao();
  sincronizarUsuario();
  salvarEmpresas();

  renderEmpresa(id);
}


// ================= FAVORITOS =================

function renderFavoritos() {

  if (!usuarioLogado) return renderAuth();

  const favs = empresas.filter(e =>
    usuarioLogado.favoritos.includes(e.id)
  );

  app.innerHTML = `
    <section class="hero small">
      <h1>Meus Favoritos</h1>
    </section>

    <div class="feed-container">
      ${
        favs.length
        ? favs.map(e => cardFeed(e)).join("")
        : "<p style='padding:20px'>Nenhum favorito ainda.</p>"
      }
    </div>
  `;
}


function renderPerfil() {

  if (!usuarioLogado) return renderAuth();

  const totalFavoritos = usuarioLogado.favoritos.length;
  const totalAvaliacoes = Object.keys(usuarioLogado.avaliacoes).length;

  const avatarImg = usuarioLogado.avatar
    ? `<img src="${usuarioLogado.avatar}" 
         style="width:120px; height:120px; border-radius:50%; object-fit:cover;">`
    : `<div style="
        width:120px;
        height:120px;
        border-radius:50%;
        background:linear-gradient(135deg,#6366f1,#a855f7);
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:3rem;
        color:white;
      ">
        ${usuarioLogado.nome[0]}
      </div>`;

  const premiumStyle = usuarioLogado.premium
    ? "background:linear-gradient(135deg,#facc15,#f59e0b); color:#111;"
    : "background:var(--bg-card);";

  app.innerHTML = `
    <section style="
      padding:40px 20px;
      text-align:center;
      ${premiumStyle}
      border-radius:0 0 40px 40px;
    ">

      ${usuarioLogado.premium ? `
        <div style="
          font-size:0.9rem;
          font-weight:700;
          background:black;
          color:#facc15;
          display:inline-block;
          padding:6px 14px;
          border-radius:20px;
          margin-bottom:15px;
        ">
          👑 USUÁRIO PREMIUM
        </div>
      ` : ""}

      ${avatarImg}

      <h2 style="margin-top:15px;">
        ${usuarioLogado.nome}
      </h2>
      <p>${usuarioLogado.email}</p>

      <div style="margin-top:10px;">
        <label style="
          cursor:pointer;
          color:#6366f1;
          font-weight:600;
        ">
          📷 Alterar Avatar
          <input type="file" 
                 accept="image/*"
                 onchange="alterarAvatar(event)"
                 style="display:none;">
        </label>
      </div>

    </section>

    <div style="padding:20px; max-width:500px; margin:auto;">

      <div style="
        display:flex;
        justify-content:space-between;
        gap:15px;
        margin-bottom:25px;
      ">

        <div style="
          flex:1;
          background:var(--bg-card);
          padding:20px;
          border-radius:20px;
          text-align:center;
          box-shadow:var(--shadow);
          border:1px solid var(--glass-border);
        ">
          <h2>❤️</h2>
          <p style="font-size:1.5rem; font-weight:700;">
            ${totalFavoritos}
          </p>
          <span>Favoritos</span>
        </div>

        <div style="
          flex:1;
          background:var(--bg-card);
          padding:20px;
          border-radius:20px;
          text-align:center;
          box-shadow:var(--shadow);
          border:1px solid var(--glass-border);
        ">
          <h2>⭐</h2>
          <p style="font-size:1.5rem; font-weight:700;">
            ${totalAvaliacoes}
          </p>
          <span>Avaliações</span>
        </div>

      </div>


      <button onclick="navigate('favoritos')" style="
        width:100%;
        padding:14px;
        margin-bottom:12px;
        border:none;
        border-radius:15px;
        font-weight:600;
        cursor:pointer;
        background:linear-gradient(135deg,#ff4757,#ff6b81);
        color:white;
      ">
        ❤️ Ver Meus Favoritos
      </button>

      <button onclick="toggleDarkMode()" style="
        width:100%;
        padding:14px;
        margin-bottom:12px;
        border:none;
        border-radius:15px;
        font-weight:600;
        cursor:pointer;
        background:linear-gradient(135deg,#6366f1,#a855f7);
        color:white;
      ">
        🌙 Alternar Dark Mode
      </button>

      <button onclick="togglePremium()" style="
        width:100%;
        padding:14px;
        margin-bottom:12px;
        border:none;
        border-radius:15px;
        font-weight:600;
        cursor:pointer;
        background:linear-gradient(135deg,#facc15,#f59e0b);
        color:black;
      ">
        👑 ${usuarioLogado.premium ? "Desativar Premium" : "Ativar Premium"}
      </button>

      <button onclick="logout()" style="
        width:100%;
        padding:14px;
        border:none;
        border-radius:15px;
        font-weight:600;
        cursor:pointer;
        background:linear-gradient(135deg,#ff9f43,#ff6f00);
        color:white;
      ">
        🚪 Sair
      </button>
      <button onclick="renderNovaEmpresa()" style="
  width:100%;
  padding:14px;
  margin-bottom:12px;
  border:none;
  border-radius:15px;
  font-weight:600;
  cursor:pointer;
  background:linear-gradient(135deg,#00c9ff,#92fe9d);
  color:black;
">
  ➕ Cadastrar Empresa
</button>

    </div>
  `;
}

//ALTERAR AVATAR//

function alterarAvatar(event) {

  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    usuarioLogado.avatar = e.target.result;
    salvarSessao();
    sincronizarUsuario();
    renderPerfil();
  };

  reader.readAsDataURL(file);
}

// PREMIUM // 
function togglePremium() {

  usuarioLogado.premium = !usuarioLogado.premium;

  salvarSessao();
  sincronizarUsuario();
  renderPerfil();
}

// ================= AUTH =================

function renderAuth() {
  app.innerHTML = `
    <section class="hero small">
      <h1>Entrar</h1>
    </section>

    <div style="padding:20px">
      <input type="text" id="nome" placeholder="Nome">
      <input type="email" id="email" placeholder="Email">
      <input type="password" id="senha" placeholder="Senha">

      <button class="btn" onclick="login()">Entrar</button>
      <button class="btn" onclick="cadastrar()">Cadastrar</button>
    </div>
  `;
}

function cadastrar() {

  const nome = document.getElementById("nome").value;
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  if (!nome || !email || !senha)
    return alert("Preencha todos os campos");

  if (usuarios.find(u => u.email === email))
    return alert("Email já cadastrado");

 const novoUsuario = {
  id: Date.now(),
  nome,
  email,
  senha,
  favoritos: [],
  avaliacoes: {},
  avatar: null,
  premium: false
};

  usuarios.push(novoUsuario);
  salvarUsuarios();

  usuarioLogado = novoUsuario;
  salvarSessao();

  navigate("perfil");
}

function login() {

  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  const usuario = usuarios.find(u =>
    u.email === email && u.senha === senha
  );

  if (!usuario) return alert("Credenciais inválidas");

  usuarioLogado = usuario;
  salvarSessao();

  navigate("perfil");
}

function logout() {
  usuarioLogado = null;
  localStorage.removeItem("usuarioLogado");
  navigate("home");
}


// ================= DARK MODE =================

function toggleDarkMode() {
  document.body.classList.toggle("dark");
}


// ================= SPLASH SAFE =================

window.addEventListener("load", () => {
  setTimeout(() => {

    const splash = document.getElementById("splash");
    if (splash) splash.style.display = "none";

    const nav = document.querySelector(".bottom-nav");
    if (nav) nav.style.display = "flex";

    app.style.display = "block";

  }, 2000);
});

//--------------//
function renderStories() {
  return `
    <div class="stories-container" style="display: flex; overflow-x: auto; padding: 15px; gap: 15px; scrollbar-width: none;">
      ${empresas.map(e => `
        <div onclick="renderEmpresa(${e.id})" style="text-align: center; cursor: pointer; flex-shrink: 0;">
          <div style="width: 70px; height: 70px; border-radius: 50%; padding: 3px; background: linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888); border: 2px solid transparent;">
            <img src="${e.fotos[0]}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 2px solid white;">
          </div>
          <span style="font-size: 10px; display: block; margin-top: 5px; font-weight: 600; color: var(--text-main);">${e.nome.split(' ')[0]}</span>
        </div>
      `).join("")}
    </div>
  `;
}

function renderNovaEmpresa() {
  app.innerHTML = `
    <section class="hero small">
      <h1>Nova Empresa</h1>
    </section>

    <div style="padding:20px; max-width:500px; margin:auto;">
      <input id="nomeEmpresa" placeholder="Nome" style="width:100%;margin-bottom:10px;padding:10px;border-radius:10px;">
      <input id="categoriaEmpresa" placeholder="Categoria (Alimentação, Fitness...)" style="width:100%;margin-bottom:10px;padding:10px;border-radius:10px;">
      <input id="descricaoEmpresa" placeholder="Descrição" style="width:100%;margin-bottom:10px;padding:10px;border-radius:10px;">
      <input id="historiaEmpresa" placeholder="História" style="width:100%;margin-bottom:10px;padding:10px;border-radius:10px;">
      <input id="localizacaoEmpresa" placeholder="Localização" style="width:100%;margin-bottom:10px;padding:10px;border-radius:10px;">
      <input id="fotoEmpresa" placeholder="URL da Foto" style="width:100%;margin-bottom:10px;padding:10px;border-radius:10px;">

      <button class="btn" onclick="cadastrarEmpresa()">Cadastrar</button>
      <button class="btn" onclick="navigate('home')" style="margin-top:10px;">Voltar</button>
    </div>
  `;
}
function cadastrarEmpresa() {

  const nova = {
    id: Date.now(),
    nome: document.getElementById("nomeEmpresa").value,
    categoria: document.getElementById("categoriaEmpresa").value.trim(),
    descricao: document.getElementById("descricaoEmpresa").value,
    historia: document.getElementById("historiaEmpresa").value,
    localizacao: document.getElementById("localizacaoEmpresa").value,
    likes: 0,
    avaliacoes: [],
    comentarios: [],
    fotos: [document.getElementById("fotoEmpresa").value]
  };

  if (!nova.nome || !nova.categoria)
    return alert("Nome e categoria são obrigatórios");

  empresas.push(nova);
  salvarEmpresas();
  renderHome();
}
render();