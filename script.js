// Lógica da página de CADASTRO
if (window.location.pathname.includes('cadastro.html')) {
    // Funções para avançar e voltar nas etapas do formulário
    let etapaAtual = 1;
    window.proximaEtapa = function(etapa) {
        document.getElementById(`etapa${etapaAtual}`).style.display = 'none';
        document.getElementById(`etapa${etapa}`).style.display = 'block';
        etapaAtual = etapa;
    }
    window.voltarEtapa = function(etapa) {
        document.getElementById(`etapa${etapaAtual}`).style.display = 'none';
        document.getElementById(`etapa${etapa}`).style.display = 'block';
        etapaAtual = etapa;
    }

    // Função para determinar o biotipo
    function determinarBiotipo(ganhaPeso, perdePeso, cresceMusculo) {
        if (ganhaPeso === 'sim' && perdePeso === 'nao') return 'Endomorfo';
        if (ganhaPeso === 'nao' && perdePeso === 'sim' && cresceMusculo === 'nao') return 'Ectomorfo';
        if (ganhaPeso === 'nao' && perdePeso === 'nao' && cresceMusculo === 'sim') return 'Mesomorfo';
        return 'Mesomorfo'; // Padrão
    }

    // Salva os dados do formulário
    document.getElementById('cadastroForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const usuario = {
            nome: document.getElementById('nome').value,
            idade: document.getElementById('idade').value,
            sexo: document.getElementById('sexo').value,
            altura: document.getElementById('altura').value,
            peso: document.getElementById('peso').value,
            pesoObjetivo: document.getElementById('pesoObjetivo').value,
            biotipo: determinarBiotipo(
                document.querySelector('input[name="ganhaPeso"]:checked').value,
                document.querySelector('input[name="perdePeso"]:checked').value,
                document.querySelector('input[name="cresceMusculo"]:checked').value
            ),
            esportes: document.getElementById('esportes').value,
            fuma: document.getElementById('fuma').value,
            bebe: document.getElementById('bebe').value,
            sono: document.getElementById('sono').value
        };
        localStorage.setItem('usuarioBUD', JSON.stringify(usuario));
        alert('Cadastro concluído com sucesso!');
        window.location.href = 'recomendacoes.html';
    });
}

// Lógica da página de PROGRESSO
if (window.location.pathname.includes('progresso.html')) {
    const progressoArea = document.getElementById('progressoArea');
    const usuarioJSON = localStorage.getItem('usuarioBUD');
    const DADOS_PROGRESSO_KEY = 'progressoPesoBUD';

    if (usuarioJSON) {
        const usuario = JSON.parse(usuarioJSON);

        // Verificação de dados incompletos
        if (!usuario.peso || !usuario.pesoObjetivo) {
            progressoArea.innerHTML = `<div class="aviso">
                <p>⚠ Hum... Parece que seus dados de cadastro estão incompletos ou corrompidos.</p>
                <p>Por favor, limpe os dados e cadastre-se novamente.</p>
                <button onclick="localStorage.clear(); window.location.href='cadastro.html';">Reiniciar Cadastro</button>
            </div>`;
        } else {
            // Lógica de exibição principal (se os dados estiverem completos)
            let progresso = JSON.parse(localStorage.getItem(DADOS_PROGRESSO_KEY)) || [];
            const pesoAtual = progresso.length > 0 ? progresso[progresso.length - 1].peso : usuario.peso;
            const pesoObjetivoNum = parseFloat(usuario.pesoObjetivo);
            const pesoAtualNum = parseFloat(pesoAtual);
           
            // --- Cálculo e exibição da meta ----------------------------------------------------------------------------------------
            const faltamKg = Math.abs(pesoAtualNum - pesoObjetivoNum).toFixed(1);
            let textoMeta = '';
            if (pesoAtualNum > pesoObjetivoNum) {
                textoMeta = `Faltam <strong>perder ${faltamKg} kg</strong> para você alcançar sua meta!`;
            } else if (pesoAtualNum < pesoObjetivoNum) {
                textoMeta = `Faltam <strong>ganhar ${faltamKg} kg</strong> para você alcançar sua meta!`;
            } else {
                textoMeta = `🎉 <strong>Parabéns! Você alcançou sua meta! Lembre-se: A manutenção dessa conquista exige tanto esforço quanto sua obtenção.</strong>`;
            }

            progressoArea.innerHTML = `
                <h2>Olá, ${usuario.nome}!</h2>
                <p>Aqui você pode acompanhar sua jornada, ver o quão perto está da sua meta e analisar se estratégias sugeridas estão funcionando.</p>
                <div class="card-progresso card-meta">
                    <h3>Sua Meta</h3>
                    <div class="meta-info">
                        <div><span>Peso Atual</span><p>${pesoAtualNum.toFixed(1)} kg</p></div>
                        <div><span>Sua Meta</span><p>${pesoObjetivoNum.toFixed(1)} kg</p></div>
                    </div>
                    <p class="interpretacao-meta">${textoMeta}</p>
                    <button class="btn-recomendacoes" onclick="window.location.href='recomendacoes.html'">Ver Minhas Recomendações</button>
                </div>
                <div class="card-progresso">
                    <h3>Gráfico de Evolução de Peso</h3>
                    <div id="graficoContainer" class="grafico-container"></div>
                    <div class="adicionar-peso">
                        <h4>Adicionar nova medição de peso</h4>
                        <input type="date" id="dataPeso" required>
                        <input type="number" id="novoPeso" placeholder="Novo peso (kg)" step="0.1" required>
                        <button id="adicionarPesoBtn">Adicionar</button>
                    </div>
                </div>`;

            document.getElementById('adicionarPesoBtn').addEventListener('click', () => {
                adicionarPeso();
                window.location.reload();
            });
           
            desenharGrafico();
        }
    } else {
        progressoArea.innerHTML = '<p class="aviso">⚠ Nenhum dado encontrado. <a href="cadastro.html">Cadastre-se</a> primeiro para ver seu progresso.</p>';
    }

    function adicionarPeso() {
        const dataInput = document.getElementById('dataPeso');
        const pesoInput = document.getElementById('novoPeso');
        if (!dataInput.value || !pesoInput.value) {
            alert('Por favor, insira uma data e um peso válidos (apenas números).');
            return;
        }
        let progresso = JSON.parse(localStorage.getItem(DADOS_PROGRESSO_KEY)) || [];
        progresso.push({ data: dataInput.value, peso: parseFloat(pesoInput.value) });
        localStorage.setItem(DADOS_PROGRESSO_KEY, JSON.stringify(progresso));
    }

    function desenharGrafico() {
        const usuario = JSON.parse(localStorage.getItem('usuarioBUD'));
        const graficoContainer = document.getElementById('graficoContainer');
        let progresso = JSON.parse(localStorage.getItem(DADOS_PROGRESSO_KEY)) || [];
        graficoContainer.innerHTML = '';
        if (progresso.length === 0) {
            progresso.push({data: "Início", peso: parseFloat(usuario.peso)});
        }
        progresso.sort((a, b) => a.data === "Início" ? -1 : new Date(a.data) - new Date(b.data));
        const pesoObjetivo = parseFloat(usuario.pesoObjetivo);
        const pesoInicial = parseFloat(usuario.peso);
        const tetoDaJornada = Math.max(pesoInicial, pesoObjetivo);
        const pisoDaJornada = Math.min(pesoInicial, pesoObjetivo);
        const margem = (tetoDaJornada - pisoDaJornada) * 0.20 || 2;
        const maxEixo = tetoDaJornada + margem;
        const minEixo = Math.max(0, pisoDaJornada - margem);
        const posicaoLinha = ((pesoObjetivo - minEixo) / (maxEixo - minEixo)) * 100;
        if (posicaoLinha >= 0 && posicaoLinha <= 100) {
            const linhaMeta = document.createElement('div');
            linhaMeta.classList.add('meta-line');
            linhaMeta.style.bottom = `${posicaoLinha}%`;
            graficoContainer.appendChild(linhaMeta);
        }
        const larguraBarra = 40;
        const espacamento = 15;
        progresso.forEach((entrada, index) => {
            const alturaWrapper = Math.max(0, ((entrada.peso - minEixo) / (maxEixo - minEixo)) * 100);
            const dataFormatada = entrada.data === "Início" ? "Início" : new Date(entrada.data).toLocaleDateString('pt-BR', {timeZone: 'UTC'});
            const barraWrapper = document.createElement('div');
            barraWrapper.classList.add('barra-wrapper');
            barraWrapper.style.height = `${Math.min(alturaWrapper, 100)}%`;
            barraWrapper.style.left = `${index * (larguraBarra + espacamento)}px`;
            barraWrapper.style.width = `${larguraBarra}px`;
            const tooltip = document.createElement('div');
            tooltip.classList.add('tooltip-progresso');
            tooltip.innerHTML = `<strong>${dataFormatada}</strong><br>${entrada.peso.toFixed(1)} kg`;
            const barra = document.createElement('div');
            barra.classList.add('barra-peso');
            barraWrapper.appendChild(tooltip);
            barraWrapper.appendChild(barra);
            graficoContainer.appendChild(barraWrapper);
        });
    }
}

// Lógica da página de ARTIGOS (Acordeão)
if (window.location.pathname.includes('artigos.html')) {
    document.querySelectorAll('.artigo-titulo').forEach(accordion => {
        accordion.addEventListener('click', function() {
            this.classList.toggle('active');
            const content = this.nextElementSibling;
            if (content.style.maxHeight) {
                content.style.maxHeight = null;
            } else {
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });
}

// Lógica da página SAIBA MAIS (Like)
if (window.location.pathname.includes('Saibamais.html')) {
    const likeButton = document.getElementById('likeButton');
    const likeCountSpan = document.getElementById('likeCount');
    const likeTextSpan = document.getElementById('likeText');
    const baseCount = parseInt(likeCountSpan.textContent, 10);
    function setInitialState() {
        const hasLiked = localStorage.getItem('budProjectLiked') === 'true';
        if (hasLiked) {
            likeTextSpan.textContent = 'Curtido';
            likeButton.classList.add('liked');
            likeCountSpan.textContent = baseCount + 1;
        } else {
            likeTextSpan.textContent = 'Curtir';
            likeButton.classList.remove('liked');
            likeCountSpan.textContent = baseCount;
        }
    }
    function handleLikeClick() {
        const hasLiked = localStorage.getItem('budProjectLiked') === 'true';
        if (hasLiked) {
            localStorage.setItem('budProjectLiked', 'false');
        } else {
            localStorage.setItem('budProjectLiked', 'true');
        }
        setInitialState();
    }
    likeButton.addEventListener('click', handleLikeClick);
    setInitialState();
}

// Lógica da página de RECOMENDAÇÕES (Recomendações personalizadas)
if (window.location.pathname.includes('recomendacoes.html')) {

    // Função IMC
    function calcularIMC(peso, alturaCm) {
        if (!peso || !alturaCm || alturaCm == 0) {
            return null;
        }
        const alturaM = parseFloat(alturaCm) / 100;
        const pesoKg = parseFloat(peso);
        const imc = pesoKg / (alturaM * alturaM);
        return imc.toFixed(1);
    }

    // Função descrição IMC
    function classificarIMC(imc) {
        if (!imc) return 'Dados insuficientes. Por favor, cadastre seu peso e altura corretamente.';
        if (imc < 18.5) return 'Você está abaixo do peso ideal, vamos resolver isso com as recomendações abaixo!';
        if (imc >= 18.5 && imc <= 24.9) return 'Você está com o peso normal, para manter-se assim, siga as recomendações abaixo!';
        if (imc >= 25 && imc <= 29.9) return 'Você está com sobrepeso, vamos trabalhar para reduzir isso com as recomendações abaixo!';
        if (imc >= 30 && imc <= 34.9) return 'Você se enquadra em Obesidade Grau I, vamos trabalhar para melhorar isso com as recomendações abaixo!';
        if (imc >= 35 && imc <= 39.9) return 'Você se enquadra em Obesidade Grau II, vamos trabalhar duro para melhorar isso com as recomendações abaixo!';
        if (imc >= 40) return 'Você se enquadra em Obesidade Grau III, vamos trabalhar intensamente para melhorar isso com as recomendações abaixo!';
        return 'Não foi possível classificar. Por favor, cadastre seu peso e altura corretamente.';
    }

    // Função que retorna um objeto com as recomendações separadas
    function gerarRecomendacoes(usuario) {
        // Objeto padrão para as recomendações
        let rec = {
            atividades: "Não foi possível gerar uma recomendação de atividade física com os dados fornecidos. Por favor, revise seu cadastro.",
            nutricao: "Não foi possível gerar uma recomendação nutricional com os dados fornecidos. Por favor, revise seu cadastro.",
            rotina: "Não foi possível gerar uma recomendação de rotina com os dados fornecidos. Por favor, revise seu cadastro."
        };

        // Valores numéricos são tratados como números
        const idade = parseInt(usuario.idade, 10);
        const peso = parseFloat(usuario.peso);
        const pesoObjetivo = parseFloat(usuario.pesoObjetivo);

        // Determinar faixa etária
        let faixaEtaria = '';
        if (idade <= 12) faixaEtaria = 'crianca';
        else if (idade <= 17) faixaEtaria = 'adolescente';
        else if (idade <= 35) faixaEtaria = 'jovemAdulto';
        else if (idade <= 59) faixaEtaria = 'adulto';
        else faixaEtaria = 'idoso';

        // Determinar objetivo
        let objetivo = '';
        if (pesoObjetivo < peso) objetivo = 'perderPeso';
        else if (pesoObjetivo > peso) objetivo = 'ganharPeso';
        else objetivo = 'manterPeso';

        // --- Lógica para preencher as recomendações -----------------------------------------------------------------------------
        if (faixaEtaria === 'crianca') {
            rec.atividades = `
                <p><strong>Frequência:</strong> De 1 a 2 horas por dia. Para a sua idade, o ideal é que as atividades sejam lúdicas e divertidas, evitando que se tornem uma obrigação para você.</p>
                <p><strong>Foco:</strong> Durante a infância, é mais importante criar hábitos saudáveis do que buscar um grande crescimento muscular ou desempenho atlético.</p>
                <ul>
                    <li><strong>Atividades Lúdicas e Esportivas:</strong> Futebol, basquete, queimada, pega-pega, dança. Essas atividades desenvolvem sua resistência, agilidade, coordenação e equilíbrio. Além disso, brincar em grupo ajuda você a trabalhar em equipe, fazer amigos e aprender a lidar com suas emoções.</li>
                    <li><strong>Estímulo de Força:</strong> Exercícios com o peso do próprio corpo, como agachamentos, flexões adaptadas (de joelhos), pranchas e brincadeiras de escalada, ajudam a fortalecer seus músculos de forma segura. <strong>Importante:</strong> Nunca use pesos ou cargas externas. O que importa é fazer os movimentos corretamente e criar o hábito.</li>
                    <li><strong>Coordenação e Equilíbrio:</strong> Atividades como ginástica, artes marciais (judô, karatê), andar de bicicleta e patins ajudam você a controlar melhor seu corpo e evitam lesões.</li>
                </ul>`;

            rec.nutricao = `
                <p><strong>Foco:</strong> Criar uma relação saudável com a comida e garantir todos os nutrientes que você precisa para crescer bem.</p>
                <ul>
                    <li><strong>Variedade:</strong> Procure consumir frutas, vegetais, grãos integrais, proteínas (carnes magras, ovos, leguminosas) e laticínios. Criar bons hábitos alimentares agora vai trazer muitos benefícios para você no futuro.</li>
                    <li><strong>Hidratação:</strong> A água deve ser a sua principal bebida todos os dias. Evite refrigerantes e sucos industrializados, deixando para consumir esses produtos só em ocasiões especiais.</li>
                    <li><strong>Açúcares e Ultraprocessados:</strong> Tente limitar ao máximo o consumo de doces, salgadinhos e fast-food. Comer muito desses alimentos aumenta o risco de obesidade, diabetes e cáries, especialmente na sua idade.</li>
                </ul>
                <p class="aviso" style="background-color: transparent; border-color: transparent; padding: 0;">Lembre-se: estas são recomendações gerais e não substituem o acompanhamento de um pediatra ou nutricionista. Sempre converse com seus pais ou responsáveis antes de fazer mudanças importantes na sua rotina.</p>`;

            rec.rotina = `
                <p><strong>Foco:</strong> Organizar o seu dia para incluir movimento, descanso e tempo para suas tarefas.</p>
                <ul>
                    <li><strong>Tempo de Tela:</strong> É importante limitar o tempo que você passa no celular, tablet e videogame, trocando por brincadeiras ao ar livre e atividades físicas. Isso vai ajudar você a crescer com saúde e evitar problemas no futuro.</li>
                    <li><strong>Sono:</strong> Dormir bem é essencial para o seu crescimento. Crianças precisam de 9 a 12 horas de sono por noite. Tente dormir e acordar em horários parecidos todos os dias para que seu corpo funcione bem.</li>
                    <li><strong>Participação Familiar:</strong> Aproveite momentos com a sua família, como passeios no parque, andar de bicicleta juntos ou praticar esportes nos fins de semana. Essas atividades são boas para o seu corpo e também para o seu bem-estar emocional.</li>
                </ul>`;
        }
        else if (faixaEtaria === 'adolescente') {    
        // --- ADOLESCENTE ---
        if (usuario.sexo === 'Masculino') {
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adolescente, Masculino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adolescente, Masculino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adolescente, Masculino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adolescente, Masculino, Perder Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adolescente, Masculino, Perder Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adolescente, Masculino, Perder Peso]</p>`;
            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adolescente, Masculino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adolescente, Masculino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adolescente, Masculino, Manter Peso]</p>`;
            }
        } else { // Feminino ou Outro
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adolescente, Feminino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adolescente, Feminino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adolescente, Feminino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adolescente, Feminino, Perder Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adolescente, Feminino, Perder Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adolescente, Feminino, Perder Peso]</p>`;
            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adolescente, Feminino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adolescente, Feminino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adolescente, Feminino, Manter Peso]</p>`;
            }
        }
    }
    else if (faixaEtaria === 'jovemAdulto') {
    // --- JOVEM ADULTO ---
         if (usuario.sexo === 'Masculino') {
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Jovem Adulto, Masculino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Jovem Adulto, Masculino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Jovem Adulto, Masculino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Jovem Adulto, Masculino, Perder Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Jovem Adulto, Masculino, Perder Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Jovem Adulto, Masculino, Perder Peso]</p>`;
            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Jovem Adulto, Masculino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Jovem Adulto, Masculino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Jovem Adulto, Masculino, Manter Peso]</p>`;
            }
        } else { // Feminino ou Outro
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Jovem Adulto, Feminino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Jovem Adulto, Feminino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Jovem Adulto, Feminino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Jovem Adulto, Feminino, Perder Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Jovem Adulto, Feminino, Perder Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Jovem Adulto, Feminino, Perder Peso]</p>`;
            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Jovem Adulto, Feminino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Jovem Adulto, Feminino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Jovem Adulto, Feminino, Manter Peso]</p>`;
            }
        }
    }
    else if (faixaEtaria === 'adulto') {
    // --- ADULTO ---
        if (usuario.sexo === 'Masculino') {
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adulto, Masculino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adulto, Masculino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adulto, Masculino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adulto, Masculino, Perder Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adulto, Masculino, Perder Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adulto, Masculino, Perder Peso]</p>`;

            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adulto, Masculino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adulto, Masculino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adulto, Masculino, Manter Peso]</p>`;
            }
        } else { // Feminino ou Outro
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adulto, Feminino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adulto, Feminino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adulto, Feminino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `
                    <p><strong>Frequência:</strong> Para alcançar seu objetivo de perder peso, o ideal é praticar atividades físicas de 4 a 6 vezes por semana. É importante combinar exercícios aeróbicos com treinos de resistência para obter melhores resultados.</p>
                    <p><strong>Foco:</strong> O foco deve ser aumentar o gasto calórico, melhorar a composição corporal e fortalecer a musculatura para sustentar o emagrecimento de forma saudável e duradoura.</p>
                    <ul>
                        <li><strong>Exercícios Aeróbicos:</strong> Caminhada rápida, corrida, ciclismo, dança e natação são ótimas opções para aumentar o seu gasto calórico e melhorar a saúde cardiovascular. O recomendado é realizar de 150 a 300 minutos por semana de exercícios aeróbicos de intensidade moderada.</li>
                        <li><strong>Treino de Resistência:</strong> Exercícios com o peso do corpo (agachamentos, flexões, pranchas) e/ou com pesos leves a moderados são fundamentais para preservar ou aumentar a massa muscular enquanto você emagrece. Treinar de 2 a 4 vezes por semana contribui para acelerar seu metabolismo.</li>
                        <li><strong>Atividades Complementares:</strong> Alongamento, yoga ou pilates ajudam a melhorar sua flexibilidade, postura e a controlar o estresse, o que também pode influenciar positivamente no processo de emagrecimento.</li>
                    </ul>`;

                rec.nutricao = `
                    <p><strong>Foco:</strong> Criar um déficit calórico moderado, com uma alimentação equilibrada, que garanta energia e saúde durante o processo de emagrecimento.</p>
                    <ul>
                        <li><strong>Distribuição de Macronutrientes:</strong> Priorize proteínas magras (frango, peixe, ovos, leguminosas) em todas as refeições para preservar sua massa muscular. Inclua boas fontes de carboidratos (arroz integral, batata, aveia) e gorduras saudáveis (abacate, azeite, oleaginosas) de forma equilibrada.</li>
                        <li><strong>Controle de Porções:</strong> Preste atenção nas quantidades e evite comer em excesso, mesmo de alimentos considerados saudáveis. Pratos balanceados e porções adequadas são essenciais para perder peso de forma sustentável.</li>
                        <li><strong>Hidratação:</strong> Mantenha uma boa ingestão de água ao longo do dia. Reduza o consumo de bebidas calóricas como refrigerantes, sucos industrializados e álcool, que podem atrapalhar o déficit calórico.</li>
                        <li><strong>Minimizar Ultraprocessados:</strong> Procure limitar o consumo de alimentos ultraprocessados, como fast-food, biscoitos recheados, salgadinhos e doces industrializados, pois eles têm alto valor calórico e baixo valor nutricional.</li>
                    </ul>
                    <p class="aviso" style="background-color: transparent; border-color: transparent; padding: 0;">Estas são recomendações gerais e não substituem o acompanhamento de um nutricionista ou médico. Para melhores resultados e segurança, consulte profissionais especializados.</p>`;

                rec.rotina = `
                    <p><strong>Foco:</strong> Organizar seus dias para manter constância nos treinos, alimentação equilibrada e descanso de qualidade.</p>
                    <ul>
                        <li><strong>Planejamento Diário:</strong> Reserve horários fixos para treinar, realizar suas refeições e dormir. Ter uma rotina organizada aumenta suas chances de sucesso e evita decisões impulsivas ao longo do dia.</li>
                        <li><strong>Gestão do Estresse:</strong> Altos níveis de estresse podem prejudicar o emagrecimento. Pratique atividades que ajudem a relaxar, como caminhadas ao ar livre, meditação ou momentos de lazer com amigos e família.</li>
                        <li><strong>Sono:</strong> Dormir de 7 a 9 horas por noite é essencial para o equilíbrio hormonal e para facilitar a perda de peso. A falta de sono pode aumentar a fome e a vontade de consumir alimentos calóricos.</li>
                        <li><strong>Consistência:</strong> Foque na constância e na construção de hábitos sustentáveis. Mudanças rápidas e radicais geralmente não trazem resultados duradouros.</li>
                    </ul>`;
            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Adulto, Feminino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Adulto, Feminino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Adulto, Feminino, Manter Peso]</p>`;
            }
        }
    }
    else if (faixaEtaria === 'idoso') {
    // --- IDOSO ---
        if (usuario.sexo === 'Masculino') {
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Idoso, Masculino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Idoso, Masculino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Idoso, Masculino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Idoso, Masculino, Perder Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Idoso, Masculino, Perder Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Idoso, Masculino, Perder Peso]</p>`;
            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Idoso, Masculino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Idoso, Masculino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Idoso, Masculino, Manter Peso]</p>`;
            }
        } else { // Feminino ou Outro
            if (objetivo === 'ganharPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Idoso, Feminino, Ganhar Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Idoso, Feminino, Ganhar Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Idoso, Feminino, Ganhar Peso]</p>`;
            } else if (objetivo === 'perderPeso') {
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Idoso, Feminino, Perder Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Idoso, Feminino, Perder Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Idoso, Feminino, Perder Peso]</p>`;
            } else { // Manter Peso
                rec.atividades = `<p>[CONTEÚDO INDISPONÍVEL - Atividades para Idoso, Feminino, Manter Peso]</p>`;
                rec.nutricao = `<p>[CONTEÚDO INDISPONÍVEL - Nutrição para Idoso, Feminino, Manter Peso]</p>`;
                rec.rotina = `<p>[CONTEÚDO INDISPONÍVEL - Rotina para Idoso, Feminino, Manter Peso]</p>`;
            }
        }
    }

    return rec; // Retorna o objeto completo
}

    // --- Lógica principal da página ---
    const usuarioJSON = localStorage.getItem('usuarioBUD');
    const area = document.getElementById('recomendacoesArea');

    if (usuarioJSON) {
        const usuario = JSON.parse(usuarioJSON);
       
        // NOVAS FUNÇÕES
        const imc = calcularIMC(usuario.peso, usuario.altura);
        const classificacaoIMC = classificarIMC(imc);
        const recomendacoes = gerarRecomendacoes(usuario);

        // ATUALIZA O HTML PARA INCLUIR O CARD
        area.innerHTML = `
            <h2 style="margin-bottom: 5px;">Olá, ${usuario.nome}!</h2>
            <p style="text-align: center; margin-bottom: 30px;">Aqui estão suas recomendações com base no seu perfil e objetivos.</p>

            <div class="card-progresso" style="margin-bottom: 30px;">
                <h3 style="text-align: center;">Seu Diagnóstico Inicial</h3>
                <p style="text-align: center; font-size: 1.1em; margin-bottom: 5px;"><strong>Seu IMC:</strong> ${imc || 'N/A'} (${classificacaoIMC})</p>
                <p style="text-align: center; font-size: 1.1em; margin-bottom: 20px;"><strong>Seu Biotipo:</strong> ${usuario.biotipo}</p>
                <p style="font-size: 0.9em; text-align: center; margin-top: 15px;">Use estas informações como base para entender as recomendações de treino e dieta abaixo.</p>
            </div>
            <div class="artigo-card">
                <button class="artigo-titulo">Atividades Físicas Recomendadas</button>
                <div class="artigo-conteudo">
                    ${recomendacoes.atividades}
                </div>
            </div>

            <div class="artigo-card">
                <button class="artigo-titulo">Diretrizes Nutricionais</button>
                <div class="artigo-conteudo">
                    ${recomendacoes.nutricao}
                </div>
            </div>

            <div class="artigo-card">
                <button class="artigo-titulo">Sugestão de Rotina e Hábitos</button>
                <div class="artigo-conteudo">
                    ${recomendacoes.rotina}
                </div>
            </div>

            <p style="margin-top: 30px;">Para aprofundar seu conhecimento, consulte a seção de <a href="artigos.html">Artigos</a>.</p>`;

        // Acordeão dos botões
        document.querySelectorAll('.artigo-titulo').forEach(accordion => {
            accordion.addEventListener('click', function() {
                this.classList.toggle('active');
                const content = this.nextElementSibling;
                if (content.style.maxHeight) {
                    content.style.maxHeight = null;
                } else {
                    content.style.maxHeight = content.scrollHeight + "px"; // Mesma lógica da página de artigos
                }
            });
        });

    } else {
        area.innerHTML = `
            <p class="aviso">⚠ Não encontramos suas informações. Por favor, faça o <a href="cadastro.html">cadastro</a> para receber suas recomendações.</p>
            <button onclick="window.location.href='cadastro.html'">Ir para Cadastro</button>`;
    }
}