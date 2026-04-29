// ===== DADOS GLOBAIS =====
const simbolos = ["🍒", "🍋", "🍉", "⭐", "💎", "🍀", "🔔"];
let usuarioAtual = null;
let usuarios = JSON.parse(localStorage.getItem('usuarios')) || {};
let transacoes = JSON.parse(localStorage.getItem('transacoes')) || {};
let configuracoes = JSON.parse(localStorage.getItem('configuracoes')) || {
  somAtivado: true,
  animacoesAtivadas: true
};
let rodadasRecentes = [];

// ===== INICIALIZAÇÃO =====
window.addEventListener('DOMContentLoaded', () => {
  verificarLogin();
  atualizarInterfaceConfiguracao();
});

// ===== AUTENTICAÇÃO =====
function verificarLogin() {
  const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
  if (usuarioSalvo) {
    usuarioAtual = JSON.parse(usuarioSalvo);
    mostrarTelaApp();
  } else {
    mostrarTelaLogin();
  }
}

function mostrarTelaLogin() {
  document.getElementById('telaLogin').classList.add('tela-ativa');
  document.getElementById('telaApp').style.display = 'none';
  document.getElementById('formLogin').addEventListener('submit', fazerLogin);
  document.getElementById('formCadastro').addEventListener('submit', fazerCadastro);
}

function mostrarTelaApp() {
  document.getElementById('telaLogin').classList.remove('tela-ativa');
  document.getElementById('telaApp').style.display = 'flex';
  atualizarTelaApp();
}

function mudarTab(aba) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('ativo'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('ativo'));
  
  if (aba === 'login') {
    document.getElementById('formLogin').parentElement.querySelector('.tab-btn:nth-child(1)').classList.add('ativo');
    document.getElementById('formLogin').classList.add('ativo');
  } else {
    document.getElementById('formCadastro').parentElement.querySelector('.tab-btn:nth-child(2)').classList.add('ativo');
    document.getElementById('formCadastro').classList.add('ativo');
  }
}

function fazerLogin(e) {
  e.preventDefault();
  const email = document.getElementById('emailLogin').value;
  const senha = document.getElementById('senhaLogin').value;

  if (usuarios[email] && usuarios[email].senha === senha) {
    usuarioAtual = usuarios[email];
    sessionStorage.setItem('usuarioLogado', JSON.stringify(usuarioAtual));
    mostrarTelaApp();
    mostrarToast('✅ Login realizado com sucesso!', 'sucesso');
  } else {
    mostrarToast('❌ Email ou senha incorretos!', 'erro');
  }
}

function fazerCadastro(e) {
  e.preventDefault();
  const nome = document.getElementById('nomeCadastro').value;
  const email = document.getElementById('emailCadastro').value;
  const senha = document.getElementById('senhaCadastro').value;
  const confirmaSenha = document.getElementById('confirmaSenha').value;

  if (senha !== confirmaSenha) {
    mostrarToast('❌ As senhas não coincidem!', 'erro');
    return;
  }

  if (usuarios[email]) {
    mostrarToast('❌ Email já registrado!', 'erro');
    return;
  }

  usuarios[email] = {
    nome,
    email,
    senha,
    saldo: 100,
    dataCriacao: new Date().toLocaleString('pt-BR')
  };

  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  transacoes[email] = [
    { tipo: 'Bônus de Boas-vindas', valor: 100, data: new Date().toLocaleString('pt-BR') }
  ];
  localStorage.setItem('transacoes', JSON.stringify(transacoes));

  mostrarToast('✅ Conta criada com sucesso! Faça login para continuar.', 'sucesso');
  mudarTab('login');
  document.getElementById('formCadastro').reset();
}

function logout() {
  sessionStorage.removeItem('usuarioLogado');
  usuarioAtual = null;
  fecharMenu();
  mostrarTelaLogin();
  document.getElementById('formLogin').reset();
  mostrarToast('👋 Você foi desconectado!', 'aviso');
}

// ===== INTERFACE APP =====
function atualizarTelaApp() {
  document.getElementById('nomeUsuario').textContent = usuarioAtual.nome;
  atualizarSaldo();
  atualizarHistoricoRodadas();
}

function atualizarSaldo() {
  document.getElementById('saldoValor').textContent = usuarioAtual.saldo.toFixed(2);
}

function atualizarHistoricoRodadas() {
  const container = document.getElementById('historicoRodadas');
  container.innerHTML = '';
  
  if (rodadasRecentes.length === 0) {
    container.innerHTML = '<p style="color: #aaa; grid-column: 1/-1;">Nenhuma rodada ainda. Comece a jogar! 🎰</p>';
    return;
  }

  rodadasRecentes.slice(-10).reverse().forEach(rodada => {
    const div = document.createElement('div');
    div.className = 'rodada-item';
    div.innerHTML = `
      <div class="rodada-simbolos">${rodada.s1}${rodada.s2}${rodada.s3}</div>
      <div class="rodada-resultado">${rodada.resultado}</div>
      <div class="rodada-valor ${rodada.valor >= 0 ? 'positivo' : 'negativo'}">${rodada.valor >= 0 ? '+' : ''}R$ ${rodada.valor.toFixed(2)}</div>
    `;
    container.appendChild(div);
  });
}

// ===== MENU LATERAL =====
function toggleMenu() {
  const menu = document.getElementById('menuLateral');
  const overlay = document.getElementById('overlayMenu');
  menu.classList.toggle('aberto');
  overlay.classList.toggle('visivel');
}

function fecharMenu() {
  document.getElementById('menuLateral').classList.remove('aberto');
  document.getElementById('overlayMenu').classList.remove('visivel');
}

// ===== JOGO SLOTS =====
function definirAposta(valor) {
  document.getElementById('inputAposta').value = valor;
}

function aumentarAposta() {
  let valor = parseInt(document.getElementById('inputAposta').value) || 10;
  if (valor < 1000) valor += 10;
  document.getElementById('inputAposta').value = valor;
}

function diminuirAposta() {
  let valor = parseInt(document.getElementById('inputAposta').value) || 10;
  if (valor > 1) valor -= 10;
  document.getElementById('inputAposta').value = valor;
}

function iniciarGiro() {
  const aposta = parseInt(document.getElementById('inputAposta').value) || 10;
  const btnGirar = document.getElementById('btnGirar');

  if (aposta > usuarioAtual.saldo) {
    mostrarToast('💰 Saldo insuficiente!', 'erro');
    return;
  }

  btnGirar.disabled = true;
  usuarioAtual.saldo -= aposta;
  atualizarSaldo();

  // Animar slots
  const slots = [document.getElementById('slot1'), document.getElementById('slot2'), document.getElementById('slot3')];
  slots.forEach(slot => slot.classList.add('girando'));

  setTimeout(() => {
    const s1 = simbolos[Math.floor(Math.random() * simbolos.length)];
    const s2 = simbolos[Math.floor(Math.random() * simbolos.length)];
    const s3 = simbolos[Math.floor(Math.random() * simbolos.length)];

    slots[0].innerText = s1;
    slots[1].innerText = s2;
    slots[2].innerText = s3;

    slots.forEach(slot => slot.classList.remove('girando'));

    let resultado = '';
    let ganho = 0;

    if (s1 === s2 && s2 === s3) {
      resultado = '🔥 JACKPOT! Você ganhou!';
      ganho = aposta * 10;
      tocarSom('vitoria');
    } else if (s1 === s2 || s2 === s3 || s1 === s3) {
      resultado = '✨ Vitória! 2 símbolos iguais!';
      ganho = aposta * 2;
      tocarSom('parcial');
    } else {
      resultado = '😢 Tente novamente!';
      ganho = 0;
      tocarSom('derrota');
    }

    usuarioAtual.saldo += ganho;
    atualizarSaldo();

    document.getElementById('resultado').innerText = resultado;

    // Salvar rodada
    const rodada = { s1, s2, s3, resultado, valor: ganho - aposta, aposta };
    rodadasRecentes.push(rodada);
    atualizarHistoricoRodadas();

    // Salvar transação
    if (!transacoes[usuarioAtual.email]) transacoes[usuarioAtual.email] = [];
    transacoes[usuarioAtual.email].push({
      tipo: 'Rodada de Slot',
      valor: ganho - aposta,
      simbolos: `${s1}${s2}${s3}`,
      data: new Date().toLocaleString('pt-BR')
    });
    localStorage.setItem('transacoes', JSON.stringify(transacoes));
    sessionStorage.setItem('usuarioLogado', JSON.stringify(usuarioAtual));

    btnGirar.disabled = false;
  }, 1000);
}

function tocarSom(tipo) {
  if (!configuracoes.somAtivado) return;
  
  // Simular sons com Web Audio API
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscilador = audioContext.createOscillator();
  const ganho = audioContext.createGain();

  oscilador.connect(ganho);
  ganho.connect(audioContext.destination);

  switch(tipo) {
    case 'vitoria':
      oscilador.frequency.value = 800;
      ganho.gain.setValueAtTime(0.3, audioContext.currentTime);
      ganho.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscilador.start(audioContext.currentTime);
      oscilador.stop(audioContext.currentTime + 0.5);
      break;
    case 'parcial':
      oscilador.frequency.value = 600;
      ganho.gain.setValueAtTime(0.2, audioContext.currentTime);
      ganho.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscilador.start(audioContext.currentTime);
      oscilador.stop(audioContext.currentTime + 0.3);
      break;
    case 'derrota':
      oscilador.frequency.value = 300;
      ganho.gain.setValueAtTime(0.15, audioContext.currentTime);
      ganho.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscilador.start(audioContext.currentTime);
      oscilador.stop(audioContext.currentTime + 0.2);
      break;
  }
}

// ===== MODAIS PIX =====
function abrirDeposito() {
  fecharMenu();
  document.getElementById('modalDeposito').classList.add('visivel');
}

function abrirSaque() {
  fecharMenu();
  document.getElementById('modalSaque').classList.add('visivel');
}

function abrirHistorico() {
  fecharMenu();
  atualizarListaHistorico();
  document.getElementById('modalHistorico').classList.add('visivel');
}

function abrirConfiguracoes() {
  fecharMenu();
  document.getElementById('modalConfiguracao').classList.add('visivel');
}

function fecharModal(modalId) {
  document.getElementById(modalId).classList.remove('visivel');
}

function confirmarDeposito() {
  const valor = parseFloat(document.getElementById('valorDeposito').value);
  const nome = document.getElementById('nomeDeposito').value;

  if (!valor || valor <= 0 || !nome) {
    mostrarToast('❌ Preencha todos os campos!', 'erro');
    return;
  }

  usuarioAtual.saldo += valor;
  atualizarSaldo();

  if (!transacoes[usuarioAtual.email]) transacoes[usuarioAtual.email] = [];
  transacoes[usuarioAtual.email].push({
    tipo: 'Depósito PIX',
    valor: valor,
    nome: nome,
    data: new Date().toLocaleString('pt-BR')
  });
  localStorage.setItem('transacoes', JSON.stringify(transacoes));
  sessionStorage.setItem('usuarioLogado', JSON.stringify(usuarioAtual));

  mostrarToast(`💰 Depósito de R$ ${valor.toFixed(2)} realizado com sucesso!`, 'sucesso');
  fecharModal('modalDeposito');
  document.getElementById('valorDeposito').value = '';
  document.getElementById('nomeDeposito').value = '';
}

function confirmarSaque() {
  const valor = parseFloat(document.getElementById('valorSaque').value);
  const chavePix = document.getElementById('chavePix').value;
  const chavePiXValue = document.getElementById('chavePiXValue').value;

  if (!valor || valor <= 0 || !chavePix || !chavePiXValue) {
    mostrarToast('❌ Preencha todos os campos!', 'erro');
    return;
  }

  if (valor > usuarioAtual.saldo) {
    mostrarToast('💰 Saldo insuficiente!', 'erro');
    return;
  }

  usuarioAtual.saldo -= valor;
  atualizarSaldo();

  if (!transacoes[usuarioAtual.email]) transacoes[usuarioAtual.email] = [];
  transacoes[usuarioAtual.email].push({
    tipo: 'Saque PIX',
    valor: -valor,
    chave: chavePiXValue,
    tipoChave: chavePix,
    data: new Date().toLocaleString('pt-BR')
  });
  localStorage.setItem('transacoes', JSON.stringify(transacoes));
  sessionStorage.setItem('usuarioLogado', JSON.stringify(usuarioAtual));

  mostrarToast(`💳 Saque de R$ ${valor.toFixed(2)} solicitado! Você receberá em breve.`, 'sucesso');
  fecharModal('modalSaque');
  document.getElementById('valorSaque').value = '';
  document.getElementById('chavePiXValue').value = '';
  document.getElementById('chavePix').value = '';
}

function atualizarListaHistorico() {
  const lista = document.getElementById('listaHistorico');
  lista.innerHTML = '';

  const historicoUsuario = transacoes[usuarioAtual.email] || [];

  if (historicoUsuario.length === 0) {
    lista.innerHTML = '<p style="color: #aaa; text-align: center; padding: 20px;">Nenhuma transação registrada</p>';
    return;
  }

  historicoUsuario.slice().reverse().forEach(transacao => {
    const isPositivo = transacao.valor >= 0;
    const div = document.createElement('div');
    div.className = 'transacao-item';
    div.innerHTML = `
      <div class="transacao-info">
        <div class="transacao-tipo">${transacao.tipo}</div>
        <div class="transacao-data">${transacao.data}</div>
      </div>
      <div class="transacao-valor ${isPositivo ? 'positivo' : 'negativo'}">${isPositivo ? '+' : ''}R$ ${Math.abs(transacao.valor).toFixed(2)}</div>
    `;
    lista.appendChild(div);
  });
}

// ===== CONFIGURAÇÕES =====
function atualizarInterfaceConfiguracao() {
  document.getElementById('somAtivado').checked = configuracoes.somAtivado;
  document.getElementById('animacoesAtivadas').checked = configuracoes.animacoesAtivadas;

  document.getElementById('somAtivado').addEventListener('change', (e) => {
    configuracoes.somAtivado = e.target.checked;
    localStorage.setItem('configuracoes', JSON.stringify(configuracoes));
  });

  document.getElementById('animacoesAtivadas').addEventListener('change', (e) => {
    configuracoes.animacoesAtivadas = e.target.checked;
    localStorage.setItem('configuracoes', JSON.stringify(configuracoes));
  });
}

function resetarJogo() {
  if (confirm('⚠️ Tem certeza? Isso vai resetar seu jogo e seus dados!')) {
    localStorage.clear();
    sessionStorage.clear();
    location.reload();
  }
}

// ===== NOTIFICAÇÕES =====
function mostrarToast(mensagem, tipo = 'aviso') {
  const toast = document.getElementById('toast');
  toast.innerText = mensagem;
  toast.className = `toast ${tipo} visivel`;

  setTimeout(() => {
    toast.classList.remove('visivel');
  }, 3000);
}
