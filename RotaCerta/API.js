/* API */

const ORS_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImNhN2FiNWFjNWEyZTRlYWNiMWFlNjc0YWVmYmUzMjIwIiwiaCI6Im11cm11cjY0In0=";

/* BUSCA COORDS */
async function buscarCoordenadas(endereco){

    try{

        let url =
        "https://api.openrouteservice.org/geocode/search?api_key=" +
        ORS_KEY +
        "&text=" + encodeURIComponent(endereco) +
        "&size=1";

        let resposta = await fetch(url);

        let dados = await resposta.json();

        if(!dados.features || dados.features.length == 0){
            return null;
        }

        let coord = dados.features[0].geometry.coordinates;

        return {
            lng: coord[0],
            lat: coord[1]
        };

    }catch(e){
        console.log("Erro coordenadas:", e);
        return null;
    }
}
/* BUSCA CEP */
async function buscarCEP(){

    let cep =
    document.getElementById("cep").value.replace(/\D/g,'');

    if(cep.length != 8) return;

    try{

        let res =
        await fetch("https://viacep.com.br/ws/" + cep + "/json/");

        let dados = await res.json();

        if(dados.erro){
            mostrarMsg("CEP não encontrado","erro");
            return;
        }

        document.getElementById("endereco").value =
        dados.logradouro + ", " + dados.bairro;

        document.getElementById("cidade").value =
        dados.localidade + " - " + dados.uf;

        mostrarMsg("Endereço encontrado","sucesso");

    }catch(e){

        mostrarMsg("Erro ao buscar CEP","erro");
    }
}

/* CALCULA ROTA USANDO ORS */
async function calcularRota(origem,destino){

    try{

        let resposta = await fetch(
        "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
        {
            method:"POST",

            headers:{
                "Authorization": ORS_KEY,
                "Content-Type":"application/json"
            },

            body: JSON.stringify({

                coordinates:[
                    [origem.lng, origem.lat],
                    [destino.lng, destino.lat]
                ]

            })
        });

        if(!resposta.ok){

            console.log("Erro ORS:", resposta.status);

            let erro = await resposta.text();
            console.log(erro);

            return null;
        }

        let dados = await resposta.json();

        let rota =
        dados.features[0].properties.summary;

        return {

            distanciaKm:
            Number((rota.distance / 1000).toFixed(2)),

            tempoMin:
            Number((rota.duration / 60).toFixed(0))
        };

    }catch(e){

        console.log("Erro rota:", e);
        return null;
    }
}

/* TESTE DE ROTA */
async function testeRota(){

    let origem =
    await buscarCoordenadas("Gravatai RS");

    let destino =
    await buscarCoordenadas("Porto Alegre RS");

    let dados =
    await calcularRota(origem,destino);

    console.log(dados);
}