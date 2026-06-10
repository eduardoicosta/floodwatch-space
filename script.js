let mapa;
let marcador;
let grafico;

const historico = JSON.parse(localStorage.getItem("historicoFlood")) || [];

mostrarHistorico();

async function buscarCidade() {
    const cidade = document.getElementById("cidade").value.trim();

    if (!cidade) {
        alert("Digite uma cidade.");
        return;
    }

    try {
        const geo = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt&format=json`
        );
        const geoData = await geo.json();

        if (!geoData.results || geoData.results.length === 0) {
            alert("Cidade não encontrada.");
            return;
        }

        const local = geoData.results[0];
        carregarDados(local.latitude, local.longitude, local.name);

    } catch (erro) {
        console.error(erro);
        alert("Erro ao buscar cidade.");
    }
}

function usarLocalizacao() {
    if (!navigator.geolocation) {
        alert("Geolocalização não suportada.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            carregarDados(pos.coords.latitude, pos.coords.longitude, "Minha Localização");
        },
        () => {
            alert("Não foi possível obter sua localização.");
        }
    );
}

async function carregarDados(lat, lon, cidade) {
    try {
        const resposta = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=precipitation&forecast_days=1`
        );
        const dados = await resposta.json();

        document.getElementById("dashboard").classList.remove("hidden");

        // Atualiza as Coordenadas no painel
        const elevacao = dados.elevation !== undefined ? dados.elevation : 0;
        document.getElementById("coordenadas").innerText = 
            `LAT: ${lat.toFixed(4)}° | LON: ${lon.toFixed(4)}° | ELEVAÇÃO: ${elevacao}m`;

        preencherCards(dados);
        criarGrafico(dados);
        criarMapa(lat, lon, cidade);
        salvarHistorico(cidade);

    } catch (erro) {
        console.error(erro);
        alert("Erro ao carregar previsão.");
    }
}

function preencherCards(dados) {
    const temperatura = dados.current.temperature_2m;
    const umidade = dados.current.relative_humidity_2m;
    const vento = dados.current.wind_speed_10m;
    const chuvaTotal = dados.hourly.precipitation.reduce((a, b) => a + b, 0);

    document.getElementById("temp").innerText = temperatura.toFixed(1) + "°C";
    document.getElementById("umidade").innerText = umidade + "%";
    document.getElementById("vento").innerText = vento + " km/h";
    document.getElementById("chuva").innerText = chuvaTotal.toFixed(1) + " mm";

    calcularRisco(chuvaTotal);
}

function calcularRisco(chuva) {
    const texto = document.getElementById("riscoTexto");
    const barra = document.getElementById("riskFill");
    let largura = 0;
    let cor = "";
    let nivel = "";

    if (chuva <= 20) {
        nivel = "🟢 Baixo"; largura = 25; cor = "#00c853";
    } else if (chuva <= 50) {
        nivel = "🟡 Médio"; largura = 50; cor = "#ffd600";
    } else if (chuva <= 80) {
        nivel = "🟠 Alto"; largura = 75; cor = "#ff9100";
    } else {
        nivel = "🔴 Crítico"; largura = 100; cor = "#ff1744";
    }

    texto.innerText = `Nível de risco: ${nivel}`;
    barra.style.width = largura + "%";
    barra.style.background = cor;

    gerarRecomendacoes(nivel);
}

function gerarRecomendacoes(risco) {
    const box = document.getElementById("recomendacoes");
    let html = "";

    if (risco.includes("Baixo")) {
        html = `<p>Condições normais. Continue acompanhando as previsões.</p>`;
    }
    if (risco.includes("Médio")) {
        html = `<ul><li>Monitore novas previsões.</li><li>Evite áreas conhecidas por alagamentos.</li></ul>`;
    }
    if (risco.includes("Alto")) {
        html = `<ul><li>Possibilidade significativa de alagamentos.</li><li>Evite deslocamentos desnecessários.</li><li>Acompanhe comunicados oficiais.</li></ul>`;
    }
    if (risco.includes("Crítico")) {
        html = `<ul><li>Risco elevado de enchentes.</li><li>Evite áreas próximas a rios e córregos.</li><li>Siga orientações da Defesa Civil.</li><li>Procure locais seguros.</li></ul>`;
    }

    box.innerHTML = html;
}

function criarGrafico(dados) {
    const horas = dados.hourly.time.map(hora => hora.slice(11, 16));
    const chuva = dados.hourly.precipitation;
    const ctx = document.getElementById("graficoChuva");

    if (grafico) {
        grafico.destroy();
    }

    grafico = new Chart(ctx, {
        type: "line",
        data: {
            labels: horas,
            datasets: [{
                label: "Precipitação (mm)",
                data: chuva,
                borderWidth: 3,
                tension: 0.4,
                borderColor: "#00ff88", /* Ajustado para combinar com o tema radar */
                backgroundColor: "rgba(0, 255, 136, 0.1)"
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: "white" } }
            },
            scales: {
                x: { ticks: { color: "white" } },
                y: { ticks: { color: "white" } }
            }
        }
    });
}

function criarMapa(lat, lon, cidade) {
    if (!mapa) {
        mapa = L.map("map").setView([lat, lon], 11);
        
        // NOVO: Imagens de Satélite Reais
        L.tileLayer(
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            {
                attribution: "© Esri, Maxar, Earthstar Geographics, NASA, USGS, ESA"
            }
        ).addTo(mapa);
    } else {
        mapa.setView([lat, lon], 11);
        if (marcador) {
            mapa.removeLayer(marcador);
        }
    }

    marcador = L.marker([lat, lon]).addTo(mapa).bindPopup(cidade).openPopup();
    setTimeout(() => {
        mapa.invalidateSize();
    }, 300);
}

function salvarHistorico(cidade) {
    historico.unshift(cidade);
    const unico = [...new Set(historico)];
    while (unico.length > 5) {
        unico.pop();
    }
    localStorage.setItem("historicoFlood", JSON.stringify(unico));
    mostrarHistorico();
}

function mostrarHistorico() {
    const lista = document.getElementById("historico");
    if (!lista) return;
    const dados = JSON.parse(localStorage.getItem("historicoFlood")) || [];
    lista.innerHTML = "";
    dados.forEach(cidade => {
        const li = document.createElement("li");
        li.textContent = cidade;
        lista.appendChild(li);
    });
}