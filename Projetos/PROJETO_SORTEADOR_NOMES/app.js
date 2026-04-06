const listaOriginalDeNomes = [
    // "ALESSANDRA DE ALMEIDA",
    // "ALESSANDRA RIBAS NEVES REIS",
    // "ALEX FELIX",
    // "ALEXANDRE VEIGA",
    // "ALINE PEREIRA DOS SANTOS",
    // "ANA CRISTINA GAUDENCIO",
    // "ANDER APARECIDO DOS SANTOS FERREIRA",
    // "ANDERSON MURÇA",
    // "ANDRE BATISTA PEREIRA DE OMENA",
    // "ANNA BEATRIZ BARBOSA CHELIGA HORTA",
    "ARIANE DA SILVA SANTOS",
    // "LUIZ EDUARDO BENEDITO MUNIZ BARBOSA",
    // "BEATRIZ DE SOUZA NUNES",
    // "BIANCA VELONISQUI DA SILVA",
    "BRAHIAN MINGATOS SANTEIRO"
    // "BRUNA AREDES MAZARO",
    // "CAIO MISSAO",
    // "CAIQUE AMARAL DA SILVA",
    // "CARLA JULIANA ROMEIRO DE ANDRADE",
    // "CARLOS ALBERTO DA SILVA FILHO",
    // "CARLOS EDUARDO MISSAO"
];

let nomesDisponiveis = [...listaOriginalDeNomes];
let nomesSorteados = [];

const elementoNomeSorteado = document.getElementById("nome-sorteado");
const elementoTotal = document.getElementById("total-nomes");
const elementoRestantes = document.getElementById("nomes-restantes");
const elementoSorteados = document.getElementById("nomes-sorteados");
const elementoLista = document.getElementById("lista-sorteados");
const botaoSortear = document.getElementById("btn-sortear");
const botaoReiniciar = document.getElementById("btn-reiniciar");

function atualizarPainel() {
    elementoTotal.textContent = listaOriginalDeNomes.length;
    elementoRestantes.textContent = nomesDisponiveis.length;
    elementoSorteados.textContent = nomesSorteados.length;

    elementoLista.innerHTML = "";

    nomesSorteados.forEach((nome, index) => {
        const item = document.createElement("li");
        item.textContent = `${index + 1}. ${nome}`;
        elementoLista.appendChild(item);
    });
}

function ajustarPronunciaNome(nome) {
    const mapaPronuncia = {
        "BRAHIAN": "Braian",
        "BRAHIAN MINGATOS SANTEIRO": "Braian Mingatos Santeiro",
        "ANDERSON MURÇA": "Anderson Mursa",
        "ARNALDO D ANGELO NETO": "Arnaldo Dângelo Neto"
    };

    return mapaPronuncia[nome] || nome;
}

function obterVozPtBr() {
    const vozes = window.speechSynthesis.getVoices();

    return (
        vozes.find(voz => voz.lang === "pt-BR") ||
        vozes.find(voz => voz.lang && voz.lang.toLowerCase().startsWith("pt")) ||
        null
    );
}

function falarTexto(texto) {
    if (!("speechSynthesis" in window)) {
        return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = "pt-BR";
    fala.rate = 1;
    fala.pitch = 1;
    fala.volume = 1;

    const voz = obterVozPtBr();
    if (voz) {
        fala.voice = voz;
    }

    synth.speak(fala);
}

function sortearNome() {
    if (nomesDisponiveis.length === 0) {
        elementoNomeSorteado.textContent = "Todos os nomes já foram sorteados";
        falarTexto("Todos os nomes já foram sorteados.");
        return;
    }

    const indiceAleatorio = Math.floor(Math.random() * nomesDisponiveis.length);
    const nomeSorteado = nomesDisponiveis[indiceAleatorio];

    nomesSorteados.push(nomeSorteado);
    nomesDisponiveis.splice(indiceAleatorio, 1);

    elementoNomeSorteado.textContent = nomeSorteado;

    const nomeFalado = ajustarPronunciaNome(nomeSorteado);
    falarTexto(nomeFalado);

    atualizarPainel();
}

function reiniciarSorteio() {
    nomesDisponiveis = [...listaOriginalDeNomes];
    nomesSorteados = [];

    elementoNomeSorteado.textContent = 'Clique em “Sortear nome”';
    atualizarPainel();
    window.speechSynthesis.cancel();
}

window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
};

botaoSortear.addEventListener("click", sortearNome);
botaoReiniciar.addEventListener("click", reiniciarSorteio);

atualizarPainel();