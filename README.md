# 🌎 FloodWatch Space

**Atividade Global Solution 1 – SPACE CONNECT (FIAP)**

## 📋 Descrição do Projeto
O **FloodWatch Space** é uma plataforma web preditiva voltada para o monitoramento do risco hidrológico e prevenção de enchentes. O sistema traduz dados brutos de modelos climáticos globais (alimentados por observação terrestre via satélites) em uma interface visual acessível. Ao buscar uma cidade, o sistema avalia a previsão de precipitação e calcula automaticamente um Nível de Risco (Verde, Amarelo, Laranja ou Vermelho), exibindo recomendações de segurança, gráficos de chuva e um mapa com visão real de satélite da região pesquisada.

## 💻 Tecnologias Utilizadas
* **Frontend:** HTML5, CSS3, e JavaScript (Vanilla).
* **Consumo de Dados:** Open-Meteo API (para dados meteorológicos, coordenadas e elevação).
* **Mapas e Imagens Orbitais:** Leaflet.js integrado ao Esri World Imagery.
* **Visualização de Dados:** Chart.js para renderização do gráfico de previsão de 24h.

## 🚀 Instruções Básicas de Execução
Este projeto foi desenvolvido focado no frontend, não exigindo instalação de dependências, Node.js ou banco de dados. Para executá-lo:
1. Faça o download ou clone este repositório.
2. Extraia os arquivos para uma pasta no seu computador.
3. Dê um duplo clique no arquivo `index.html` para abri-lo no seu navegador padrão (recomenda-se Google Chrome, Edge ou Firefox).
4. Na barra de pesquisa, digite o nome de uma cidade (ex: "São Paulo") e clique em "Buscar", ou utilize o botão "Minha Localização".