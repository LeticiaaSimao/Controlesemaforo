const express = require("express");
const mqtt =  require("mqtt");
const http = require("http");
const { Server } = require("socket.io");

// Configurando servidor express
const app = express();
const server = http.createServer(app);

//Configurando websocket
const io = new Server(server);

//configurando parametros
const port = 3005
const URL_BROKER = "mqtt://broker.hivemq.com";
const TOPIC_STATUS = "leticia/status/semaforo";
const TOPIC_CONTROLE = "leticia/controle/semaforo";
const PORT_BROKER = 1883;

//Configurando veriaveis globais
mqttEstadoAnterior = "";

//Arquivos de frontend na pasta public
app.use(express.static("Semaforo-web"));

//rodar servidor
server.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});

//criar a conexao mqtt
const client = mqtt.connect(URL_BROKER,PORT_BROKER);

//status servidor MQTT
client.on("connect", () => {
  console.log("Conectado ao MQTT");
  client.subscribe(TOPIC_STATUS);
  mqttEstado("Conectado");
});

client.on("offline", () => {
  console.console.console.warn("Cliente MQTT desconectado");
  mqttEstado("Desconectado");
});

client.on("error", (error) =>{
    console.error("Erro de conexão:", error);
    mqttEstado("Reconectando");
}); 

//receber mensagem do MQTT
client.on("message", (topic, message) => {
    console.log(`[${topic}] ${message}`);
    io.emit("semaforo_status", message.toString());
});

//receber as conexoes do frontend  via websocket
io.on("connection", (socket) => {
    console.log("novo cliente conectado");
    io.emit("semaforo_status", mqttEstadoAnterior);

    socket.on("controleManual", (botao) => {
        client.publish("TOPIC_CONTROLE", botao);
        console.log("Botão Acionado:", botao);
    });
})

//funcoes locais
function mqttEstado(estado){
    mqttEstadoAnterior = estado;
    io.emit("mqtt_status", estado);
}