import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getFirestore, collection, addDoc, doc, getDoc, setDoc, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-analytics.js";

// FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyCo_UrEnOlv4reCnQcFJC-l4_YSN9mkYG4",
  authDomain: "cassinorpg-ad9bf.firebaseapp.com",
  databaseURL: "https://cassinorpg-ad9bf-default-rtdb.firebaseio.com",
  projectId: "cassinorpg-ad9bf",
  storageBucket: "cassinorpg-ad9bf.firebasestorage.app",
  messagingSenderId: "598439034743",
  appId: "1:598439034743:web:f36be9c18099f8c6b2eb72",
  measurementId: "G-QD15TKCM1D"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

// ================== VARIÁVEIS ==================
let jogador = '';
let saldo = 1000;
let cartas21 = [];
let pontos21 = 0;
let apostaAtual = 0;

// ================== LOGIN ==================
window.entrar = async function() {
    jogador = document.getElementById('nomeJogador').value.trim();
    if(!jogador){ alert("Digite seu nome!"); return; }

    // Verificar se já existe jogador no Firebase
    const docRef = doc(db,"jogadores",jogador);
    const docSnap = await getDoc(docRef);
    if(docSnap.exists()){
        saldo = docSnap.data().saldo;
    } else {
        await setDoc(docRef, { saldo });
    }

    document.getElementById('saldoDiv').innerText = `Saldo: ${saldo}`;
    carregarHistoricoFirebase();
}

// ================== FUNÇÕES AUXILIARES ==================
function getAposta(){
    const val = parseInt(document.getElementById('apostaJogador').value);
    if(isNaN(val)||val<=0){ alert("Digite um valor válido!"); return null; }
    if(val>saldo){ alert("Saldo insuficiente!"); return null; }
    return val;
}

function atualizarSaldoFirebase(){
    const docRef = doc(db,"jogadores",jogador);
    setDoc(docRef,{ saldo });
}

// ================== HISTÓRICO ==================
async function registrarHistorico(jogo,aposta,ganho){
    const data = new Date();
    // Salvar no Firestore
    await addDoc(collection(db,"historico"), { jogador, jogo, aposta, ganho, data });

    saldo += ganho - aposta;
    atualizarSaldoFirebase();
    document.getElementById('saldoDiv').innerText = `Saldo: ${saldo}`;
}

function carregarHistoricoFirebase(){
    const tbody = document.querySelector('#historico tbody');
    const q = query(collection(db,"historico"), orderBy("data","desc"));
    onSnapshot(q, snapshot=>{
        tbody.innerHTML='';
        snapshot.forEach(doc=>{
            const linha = doc.data();
            const dataFormatada = linha.data.toDate().toLocaleString();
            tbody.innerHTML += `<tr>
                <td>${linha.jogador}</td>
                <td>${linha.jogo}</td>
                <td>${linha.aposta}</td>
                <td>${linha.ganho}</td>
                <td>${dataFormatada}</td>
            </tr>`;
        });
    });
}

// ================== MÚSICA ==================
window.tocarMusica = function(){
    const musica = document.getElementById('musica');
    if(musica.paused) musica.play();
    else musica.pause();
}

// ================== JOGOS ==================

// CAÇA-NÍQUEL
window.jogarCaça = function(){
    const aposta = getAposta();
    if(!aposta) return;
    const cores=['🍒','🍋','🍉','⭐','7️⃣'];
    let resultado='';
    for(let i=0;i<3;i++){
        let idx=Math.floor(Math.random()*cores.length);
        resultado+=cores[idx]+' ';
    }
    alert("Resultado: "+resultado);
    const ganho = (resultado.split(' ').filter(c=>c==resultado.split(' ')[0]).length==3)?aposta*5:0;
    registrarHistorico('Caça-níquel',aposta,ganho);
}

// 21 (BLACKJACK)
window.jogar21 = function(){
    const aposta = getAposta();
    if(!aposta) return;
    saldo -= aposta;
    cartas21=[];
    pontos21=0;
    apostaAtual = aposta;
    document.getElementById('mesa21').style.display='block';
    pedirCarta();
    pedirCarta();
}

window.pedirCarta = function(){
    const valor = Math.floor(Math.random()*11)+1;
    cartas21.push(valor);
    pontos21 += valor;
    renderCartas21();
    if(pontos21>21){ 
        alert("Você perdeu! Pontos: "+pontos21);
        document.getElementById('mesa21').style.display='none';
        registrarHistorico('21',apostaAtual,0);
    }
}

window.parar21 = function(){
    let ganho = (pontos21<=21)?apostaAtual*2:0;
    alert("Pontos finais: "+pontos21+" Ganho: "+ganho);
    saldo += ganho;
    document.getElementById('mesa21').style.display='none';
    registrarHistorico('21',apostaAtual,ganho);
}

function renderCartas21(){
    const div = document.getElementById('cartasDiv');
    div.innerHTML='';
    cartas21.forEach(c=>{
        const span = document.createElement('span');
        span.textContent=c;
        div.appendChild(span);
    });
}

// ROLETA
window.jogarRoleta = function(){
    const aposta = getAposta();
    if(!aposta) return;
    saldo -= aposta;
    const cores=['Vermelho','Preto','Verde'];
    const escolha = cores[Math.floor(Math.random()*cores.length)];
    alert("Roleta: "+escolha);
    const ganho = (Math.random()<0.5)?aposta*2:0;
    registrarHistorico('Roleta',aposta,ganho);
}

// CORRIDA NINJA
window.jogarCorrida = function(){
    const aposta = getAposta();
    if(!aposta) return;
    saldo -= aposta;
    const ninjas = ['Naruto','Sasuke','Sakura','Kakashi'];
    let vencedor = ninjas[Math.floor(Math.random()*ninjas.length)];
    alert("Vencedor: "+vencedor);
    const ganho = (vencedor=='Naruto')?aposta*2:0;
    registrarHistorico('Corrida Ninja',aposta,ganho);
}
