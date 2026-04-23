document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEYS = {
        socios: 'sasv_socios',
        participantes: 'sasv_participantes',
        despesas: 'sasv_despesas'
    };
    const API_CONFIG = {
        baseUrl: window.location.protocol === 'file:' ? 'http://127.0.0.1:3000' : '',
        timeoutMs: 2500
    };

    const currencyFormatter = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    const dateFormatter = new Intl.DateTimeFormat('pt-BR');
    const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short'
    });

    const refs = {
        navLinks: document.querySelectorAll('.nav-menu a'),
        sections: document.querySelectorAll('.content-section'),
        currentBalance: document.getElementById('current-balance'),
        totalEntradas: document.getElementById('total-entradas'),
        totalSaidas: document.getElementById('total-saidas'),
        totalSocios: document.getElementById('total-socios'),
        totalParticipantes: document.getElementById('total-participantes'),
        parcelasPagas: document.getElementById('parcelas-pagas'),
        btnExportarBackup: document.getElementById('btn-exportar-backup'),
        btnImportarBackup: document.getElementById('btn-importar-backup'),
        inputImportarBackup: document.getElementById('input-importar-backup'),
        backupStatus: document.getElementById('backup-status'),
        storageStatus: document.getElementById('storage-status'),
        appMessages: document.getElementById('app-messages'),
        movementChartCanvas: document.getElementById('movementChart'),
        chartFallback: document.getElementById('chart-fallback'),
        reportForm: document.getElementById('relatorio-form'),
        reportDataInicial: document.getElementById('relatorio-data-inicial'),
        reportDataFinal: document.getElementById('relatorio-data-final'),
        btnLimparRelatorio: document.getElementById('btn-limpar-relatorio'),
        reportRecebidoParcelas: document.getElementById('report-recebido-parcelas'),
        reportEntradasExtras: document.getElementById('report-entradas-extras'),
        reportTotalEntradas: document.getElementById('report-total-entradas'),
        reportTotalSaidas: document.getElementById('report-total-saidas'),
        reportSaldo: document.getElementById('report-saldo'),
        reportMovimentacoes: document.getElementById('report-movimentacoes'),
        reportPeriodLabel: document.getElementById('report-period-label'),
        socioForm: document.getElementById('socio-form'),
        socioId: document.getElementById('socio-id'),
        nomeSocio: document.getElementById('nome-socio'),
        celularSocio: document.getElementById('celular-socio'),
        emailSocio: document.getElementById('email-socio'),
        btnSalvarSocio: document.getElementById('btn-salvar'),
        btnCancelarSocio: document.getElementById('btn-cancelar'),
        filtroSocios: document.getElementById('filtro-socios'),
        btnExportarSocios: document.getElementById('btn-exportar-socios'),
        tabelaSociosBody: document.querySelector('#tabela-socios tbody'),
        participanteForm: document.getElementById('participante-form'),
        participanteId: document.getElementById('participante-id'),
        nomeParticipante: document.getElementById('nome-participante'),
        valorParticipacao: document.getElementById('valor-participacao'),
        parcelas: document.getElementById('parcelas'),
        btnSalvarParticipante: document.getElementById('btn-salvar-participante'),
        btnCancelarParticipante: document.getElementById('btn-cancelar-participante'),
        filtroParticipantes: document.getElementById('filtro-participantes'),
        filtroStatusParticipantes: document.getElementById('filtro-status-participantes'),
        btnExportarParticipantes: document.getElementById('btn-exportar-participantes'),
        tabelaParticipantesBody: document.querySelector('#tabela-participantes tbody'),
        despesaForm: document.getElementById('despesa-form'),
        despesaId: document.getElementById('despesa-id'),
        descricaoDespesa: document.getElementById('descricao-despesa'),
        tipoDespesa: document.getElementById('tipo-despesa'),
        valorDespesa: document.getElementById('valor-despesa'),
        dataDespesa: document.getElementById('data-despesa'),
        btnSalvarDespesa: document.getElementById('btn-salvar-despesa'),
        btnCancelarDespesa: document.getElementById('btn-cancelar-despesa'),
        filtroDespesas: document.getElementById('filtro-despesas'),
        filtroTipoDespesas: document.getElementById('filtro-tipo-despesas'),
        btnExportarDespesas: document.getElementById('btn-exportar-despesas'),
        tabelaDespesasBody: document.querySelector('#tabela-despesas tbody')
    };

    const state = {
        socios: [],
        participantes: [],
        despesas: [],
        relatorio: {
            dataInicial: '',
            dataFinal: ''
        },
        storageMode: 'carregando'
    };

    let movementChart = null;
    let persistPromise = Promise.resolve();

    initializeNavigation();
    bindSocioEvents();
    bindParticipanteEvents();
    bindDespesaEvents();
    bindUtilityEvents();
    resetDespesaForm();
    updateStorageStatus('Carregando dados...', 'info');
    bootstrapData();

    function initializeNavigation() {
        refs.navLinks.forEach((link) => {
            link.addEventListener('click', (event) => {
                event.preventDefault();
                const targetId = event.currentTarget.getAttribute('href');
                activateSection(targetId);
            });
        });

        activateSection('#dashboard');
    }

    function activateSection(targetId) {
        refs.navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === targetId;
            link.classList.toggle('active', isActive);
            link.setAttribute('aria-current', isActive ? 'page' : 'false');
        });

        refs.sections.forEach((section) => {
            section.classList.toggle('active', `#${section.id}` === targetId);
        });
    }

    function bindSocioEvents() {
        refs.socioForm.addEventListener('submit', handleSocioSubmit);
        refs.btnCancelarSocio.addEventListener('click', resetSocioForm);
        refs.tabelaSociosBody.addEventListener('click', handleSocioTableClick);
    }

    function bindParticipanteEvents() {
        refs.participanteForm.addEventListener('submit', handleParticipanteSubmit);
        refs.btnCancelarParticipante.addEventListener('click', resetParticipanteForm);
        refs.tabelaParticipantesBody.addEventListener('click', handleParticipanteTableClick);
    }

    function bindDespesaEvents() {
        refs.despesaForm.addEventListener('submit', handleDespesaSubmit);
        refs.btnCancelarDespesa.addEventListener('click', resetDespesaForm);
        refs.tabelaDespesasBody.addEventListener('click', handleDespesaTableClick);
    }

    function bindUtilityEvents() {
        refs.filtroSocios.addEventListener('input', renderSocios);
        refs.filtroParticipantes.addEventListener('input', renderParticipantes);
        refs.filtroStatusParticipantes.addEventListener('change', renderParticipantes);
        refs.filtroDespesas.addEventListener('input', renderDespesas);
        refs.filtroTipoDespesas.addEventListener('change', renderDespesas);
        refs.btnExportarBackup.addEventListener('click', exportBackupJson);
        refs.btnImportarBackup.addEventListener('click', () => refs.inputImportarBackup.click());
        refs.inputImportarBackup.addEventListener('change', handleBackupImport);
        refs.btnExportarSocios.addEventListener('click', exportSociosCsv);
        refs.btnExportarParticipantes.addEventListener('click', exportParticipantesCsv);
        refs.btnExportarDespesas.addEventListener('click', exportDespesasCsv);
        refs.reportForm.addEventListener('submit', handleReportSubmit);
        refs.btnLimparRelatorio.addEventListener('click', clearReportFilter);
    }

    async function bootstrapData() {
        try {
            const apiState = await loadStateFromApi();
            applyLoadedState(apiState);
            state.storageMode = 'api';
            updateStorageStatus('API local ativa.', 'success');
            showMessage('Aplicacao conectada a API local.', 'success', {
                title: 'API conectada',
                duration: 2600
            });
        } catch (error) {
            console.warn('API local indisponivel, usando armazenamento do navegador.', error);
            applyLoadedState({
                socios: loadCollection(STORAGE_KEYS.socios),
                participantes: loadCollection(STORAGE_KEYS.participantes),
                despesas: loadCollection(STORAGE_KEYS.despesas)
            });
            state.storageMode = 'local';
            updateStorageStatus('Modo local no navegador.', 'info');
            showMessage('API local indisponivel. Sistema funcionando com armazenamento do navegador.', 'info', {
                title: 'Modo local',
                duration: 4500
            });
        }

        renderAll();
    }

    function applyLoadedState(payload) {
        state.socios = normalizeSocios(payload.socios || []);
        state.participantes = normalizeParticipantes(payload.participantes || []);
        state.despesas = normalizeDespesas(payload.despesas || []);
        cacheCurrentStateLocally();
    }

    function handleSocioSubmit(event) {
        event.preventDefault();
        const isEditing = Boolean(refs.socioId.value);

        const socio = {
            id: refs.socioId.value ? Number(refs.socioId.value) : generateId(),
            nome: refs.nomeSocio.value.trim(),
            celular: refs.celularSocio.value.trim(),
            email: refs.emailSocio.value.trim()
        };

        if (!socio.nome || !socio.celular || !socio.email) {
            showMessage('Preencha todos os dados do socio antes de salvar.', 'error');
            return;
        }

        const existingIndex = state.socios.findIndex((item) => item.id === socio.id);

        if (existingIndex >= 0) {
            state.socios[existingIndex] = socio;
        } else {
            state.socios.push(socio);
        }

        persistCollection(STORAGE_KEYS.socios, state.socios);
        renderSocios();
        renderDashboard();
        resetSocioForm();
        showMessage(isEditing ? 'Socio atualizado com sucesso.' : 'Socio cadastrado com sucesso.', 'success');
    }

    function handleSocioTableClick(event) {
        const button = event.target.closest('button[data-action]');

        if (!button) {
            return;
        }

        const socioId = Number(button.dataset.id);
        const socio = state.socios.find((item) => item.id === socioId);

        if (!socio) {
            return;
        }

        if (button.dataset.action === 'edit-socio') {
            refs.socioId.value = String(socio.id);
            refs.nomeSocio.value = socio.nome;
            refs.celularSocio.value = socio.celular;
            refs.emailSocio.value = socio.email;
            refs.btnSalvarSocio.textContent = 'Salvar alteracao';
            refs.btnCancelarSocio.classList.remove('hidden');
            activateSection('#socios');
            refs.nomeSocio.focus();
            return;
        }

        if (button.dataset.action === 'delete-socio' && window.confirm(`Excluir o socio "${socio.nome}"?`)) {
            state.socios = state.socios.filter((item) => item.id !== socioId);
            persistCollection(STORAGE_KEYS.socios, state.socios);
            renderSocios();
            renderDashboard();
            resetSocioForm();
            showMessage('Socio excluido com sucesso.', 'info');
        }
    }

    function handleParticipanteSubmit(event) {
        event.preventDefault();
        const isEditing = Boolean(refs.participanteId.value);

        const nome = refs.nomeParticipante.value.trim();
        const valorTotal = roundCurrency(Number(refs.valorParticipacao.value));
        const totalParcelas = Number(refs.parcelas.value);

        if (!nome || !Number.isFinite(valorTotal) || valorTotal <= 0) {
            showMessage('Informe um nome e um valor total valido para o participante.', 'error');
            return;
        }

        if (!Number.isInteger(totalParcelas) || totalParcelas < 1 || totalParcelas > 10) {
            showMessage('O numero de parcelas deve ficar entre 1 e 10.', 'error');
            return;
        }

        const participanteId = refs.participanteId.value ? Number(refs.participanteId.value) : generateId();
        const existing = state.participantes.find((item) => item.id === participanteId);
        const installmentValues = splitInstallments(valorTotal, totalParcelas);
        const pagamentos = existing
            ? existing.pagamentos
                .filter((pagamento) => pagamento.numero <= totalParcelas)
                .map((pagamento) => ({
                    ...pagamento,
                    valorPago: installmentValues[pagamento.numero - 1]
                }))
            : [];

        const participante = {
            id: participanteId,
            nome,
            valorTotal,
            parcelas: totalParcelas,
            pagamentos
        };

        const existingIndex = state.participantes.findIndex((item) => item.id === participanteId);

        if (existingIndex >= 0) {
            state.participantes[existingIndex] = participante;
        } else {
            state.participantes.push(participante);
        }

        persistCollection(STORAGE_KEYS.participantes, state.participantes);
        renderParticipantes();
        renderDashboard();
        resetParticipanteForm();
        showMessage(isEditing ? 'Participante atualizado com sucesso.' : 'Participante cadastrado com sucesso.', 'success');
    }

    function handleParticipanteTableClick(event) {
        const button = event.target.closest('button[data-action]');

        if (!button) {
            return;
        }

        const participanteId = Number(button.dataset.id);
        const participante = state.participantes.find((item) => item.id === participanteId);

        if (!participante) {
            return;
        }

        if (button.dataset.action === 'edit-participante') {
            refs.participanteId.value = String(participante.id);
            refs.nomeParticipante.value = participante.nome;
            refs.valorParticipacao.value = participante.valorTotal.toFixed(2);
            refs.parcelas.value = String(participante.parcelas);
            refs.btnSalvarParticipante.textContent = 'Salvar alteracao';
            refs.btnCancelarParticipante.classList.remove('hidden');
            activateSection('#participantes');
            refs.nomeParticipante.focus();
            return;
        }

        if (button.dataset.action === 'toggle-payment') {
            const parcelaNumero = Number(button.dataset.parcela);
            toggleParticipantePayment(participante, parcelaNumero);
            return;
        }

        if (button.dataset.action === 'delete-participante' && window.confirm(`Excluir o participante "${participante.nome}"?`)) {
            state.participantes = state.participantes.filter((item) => item.id !== participanteId);
            persistCollection(STORAGE_KEYS.participantes, state.participantes);
            renderParticipantes();
            renderDashboard();
            resetParticipanteForm();
            showMessage('Participante excluido com sucesso.', 'info');
        }
    }

    function handleDespesaSubmit(event) {
        event.preventDefault();
        const isEditing = Boolean(refs.despesaId.value);

        const despesa = {
            id: refs.despesaId.value ? Number(refs.despesaId.value) : generateId(),
            descricao: refs.descricaoDespesa.value.trim(),
            tipo: refs.tipoDespesa.value === 'entrada' ? 'entrada' : 'saida',
            valor: roundCurrency(Number(refs.valorDespesa.value)),
            data: refs.dataDespesa.value
        };

        if (!despesa.descricao || !Number.isFinite(despesa.valor) || despesa.valor <= 0 || !despesa.data) {
            showMessage('Preencha descricao, valor e data validos para o lancamento.', 'error');
            return;
        }

        const existingIndex = state.despesas.findIndex((item) => item.id === despesa.id);

        if (existingIndex >= 0) {
            state.despesas[existingIndex] = despesa;
        } else {
            state.despesas.push(despesa);
        }

        persistCollection(STORAGE_KEYS.despesas, state.despesas);
        renderDespesas();
        renderDashboard();
        resetDespesaForm();
        showMessage(isEditing ? 'Lancamento atualizado com sucesso.' : 'Lancamento salvo com sucesso.', 'success');
    }

    function handleDespesaTableClick(event) {
        const button = event.target.closest('button[data-action]');

        if (!button) {
            return;
        }

        const despesaId = Number(button.dataset.id);
        const despesa = state.despesas.find((item) => item.id === despesaId);

        if (!despesa) {
            return;
        }

        if (button.dataset.action === 'edit-despesa') {
            refs.despesaId.value = String(despesa.id);
            refs.descricaoDespesa.value = despesa.descricao;
            refs.tipoDespesa.value = despesa.tipo;
            refs.valorDespesa.value = despesa.valor.toFixed(2);
            refs.dataDespesa.value = despesa.data;
            refs.btnSalvarDespesa.textContent = 'Salvar alteracao';
            refs.btnCancelarDespesa.classList.remove('hidden');
            activateSection('#despesas');
            refs.descricaoDespesa.focus();
            return;
        }

        if (button.dataset.action === 'delete-despesa' && window.confirm(`Excluir o lancamento "${despesa.descricao}"?`)) {
            state.despesas = state.despesas.filter((item) => item.id !== despesaId);
            persistCollection(STORAGE_KEYS.despesas, state.despesas);
            renderDespesas();
            renderDashboard();
            resetDespesaForm();
            showMessage('Lancamento excluido com sucesso.', 'info');
        }
    }

    function toggleParticipantePayment(participante, parcelaNumero) {
        const installmentValues = splitInstallments(participante.valorTotal, participante.parcelas);
        const paymentIndex = participante.pagamentos.findIndex((pagamento) => pagamento.numero === parcelaNumero);

        if (paymentIndex >= 0) {
            participante.pagamentos.splice(paymentIndex, 1);
        } else {
            participante.pagamentos.push({
                numero: parcelaNumero,
                valorPago: installmentValues[parcelaNumero - 1],
                atualizadoEm: new Date().toISOString()
            });
        }

        participante.pagamentos.sort((left, right) => left.numero - right.numero);
        persistCollection(STORAGE_KEYS.participantes, state.participantes);
        renderParticipantes();
        renderDashboard();
        showMessage(
            paymentIndex >= 0 ? 'Pagamento estornado com sucesso.' : 'Parcela marcada como paga.',
            paymentIndex >= 0 ? 'info' : 'success'
        );
    }

    function renderAll() {
        renderSocios();
        renderParticipantes();
        renderDespesas();
        renderDashboard();
        renderReport();
    }

    function renderSocios() {
        refs.tabelaSociosBody.innerHTML = '';
        const sociosFiltrados = getFilteredSocios();

        if (sociosFiltrados.length === 0) {
            refs.tabelaSociosBody.appendChild(createEmptyRow(4, 'Nenhum socio cadastrado ate o momento.'));
            if (state.socios.length > 0) {
                refs.tabelaSociosBody.innerHTML = '';
                refs.tabelaSociosBody.appendChild(createEmptyRow(4, 'Nenhum socio encontrado para o filtro atual.'));
            }
            return;
        }

        sociosFiltrados.forEach((socio) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(socio.nome)}</td>
                <td>${escapeHtml(socio.celular)}</td>
                <td>${escapeHtml(socio.email)}</td>
                <td>
                    <div class="table-actions">
                        <button type="button" class="btn-alterar" data-action="edit-socio" data-id="${socio.id}">Editar</button>
                        <button type="button" class="btn-excluir" data-action="delete-socio" data-id="${socio.id}">Excluir</button>
                    </div>
                </td>
            `;
            refs.tabelaSociosBody.appendChild(row);
        });
    }

    function renderParticipantes() {
        refs.tabelaParticipantesBody.innerHTML = '';
        const participanteRows = getFilteredParticipanteRows();

        if (participanteRows.length === 0) {
            refs.tabelaParticipantesBody.appendChild(createEmptyRow(6, 'Nenhum participante cadastrado ate o momento.'));
            if (state.participantes.length > 0) {
                refs.tabelaParticipantesBody.innerHTML = '';
                refs.tabelaParticipantesBody.appendChild(createEmptyRow(6, 'Nenhum participante ou parcela encontrado para o filtro atual.'));
            }
            return;
        }

        participanteRows.forEach((rowData) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(rowData.nome)}</td>
                <td>${rowData.parcelaNumero}/${rowData.totalParcelas}</td>
                <td>${formatCurrency(rowData.valorParcela)}</td>
                <td>
                    <span class="status-pill ${rowData.status === 'pago' ? 'status-paid' : 'status-pending'}">
                        ${rowData.status === 'pago' ? 'Pago' : 'Pendente'}
                    </span>
                </td>
                <td>${rowData.atualizadoEm ? formatDateTime(rowData.atualizadoEm) : '-'}</td>
                <td>
                    <div class="table-actions">
                        <button type="button" class="btn-toggle" data-action="toggle-payment" data-id="${rowData.participanteId}" data-parcela="${rowData.parcelaNumero}">
                            ${rowData.status === 'pago' ? 'Estornar' : 'Marcar pago'}
                        </button>
                        <button type="button" class="btn-alterar" data-action="edit-participante" data-id="${rowData.participanteId}">Editar</button>
                        <button type="button" class="btn-excluir" data-action="delete-participante" data-id="${rowData.participanteId}">Excluir</button>
                    </div>
                </td>
            `;
            refs.tabelaParticipantesBody.appendChild(row);
        });
    }

    function renderDespesas() {
        refs.tabelaDespesasBody.innerHTML = '';
        const despesasFiltradas = getFilteredDespesas();

        if (despesasFiltradas.length === 0) {
            refs.tabelaDespesasBody.appendChild(createEmptyRow(5, 'Nenhum lancamento cadastrado ate o momento.'));
            if (state.despesas.length > 0) {
                refs.tabelaDespesasBody.innerHTML = '';
                refs.tabelaDespesasBody.appendChild(createEmptyRow(5, 'Nenhum lancamento encontrado para o filtro atual.'));
            }
            return;
        }

        despesasFiltradas.forEach((despesa) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatDate(despesa.data)}</td>
                <td>${escapeHtml(despesa.descricao)}</td>
                <td>
                    <span class="type-pill type-${despesa.tipo}">
                        ${despesa.tipo === 'entrada' ? 'Entrada' : 'Saida'}
                    </span>
                </td>
                <td class="${despesa.tipo === 'entrada' ? 'value-positive' : 'value-negative'}">
                    ${formatCurrency(despesa.valor)}
                </td>
                <td>
                    <div class="table-actions">
                        <button type="button" class="btn-alterar" data-action="edit-despesa" data-id="${despesa.id}">Editar</button>
                        <button type="button" class="btn-excluir" data-action="delete-despesa" data-id="${despesa.id}">Excluir</button>
                    </div>
                </td>
            `;
            refs.tabelaDespesasBody.appendChild(row);
        });
    }

    function renderDashboard() {
        const dashboard = calculateDashboard();

        refs.currentBalance.textContent = formatCurrency(dashboard.saldoAtual);
        refs.totalEntradas.textContent = formatCurrency(dashboard.totalEntradas);
        refs.totalSaidas.textContent = formatCurrency(dashboard.totalSaidas);
        refs.totalSocios.textContent = String(state.socios.length);
        refs.totalParticipantes.textContent = String(state.participantes.length);
        refs.parcelasPagas.textContent = `${dashboard.parcelasPagas}/${dashboard.totalParcelas}`;

        renderMovementChart(dashboard);
    }

    function exportBackupJson() {
        const payload = {
            exportadoEm: new Date().toISOString(),
            resumo: calculateDashboard(),
            socios: state.socios,
            participantes: state.participantes,
            despesas: state.despesas
        };

        downloadFile(
            `sasv-backup-${getFileDateStamp()}.json`,
            JSON.stringify(payload, null, 2),
            'application/json;charset=utf-8'
        );
        setBackupStatus('Backup exportado com sucesso no navegador.', false);
        showMessage('Backup JSON exportado com sucesso.', 'success');
    }

    function exportSociosCsv() {
        const sociosFiltrados = getFilteredSocios();

        if (sociosFiltrados.length === 0) {
            showMessage('Nao ha socios para exportar com o filtro atual.', 'error');
            return;
        }

        const csvContent = createCsvContent(
            ['Nome', 'Celular', 'E-mail'],
            sociosFiltrados.map((socio) => [socio.nome, socio.celular, socio.email])
        );

        downloadFile(`sasv-socios-${getFileDateStamp()}.csv`, csvContent, 'text/csv;charset=utf-8');
        showMessage('CSV de socios exportado com sucesso.', 'success');
    }

    function exportParticipantesCsv() {
        const participanteRows = getFilteredParticipanteRows();

        if (participanteRows.length === 0) {
            showMessage('Nao ha participantes para exportar com o filtro atual.', 'error');
            return;
        }

        const csvContent = createCsvContent(
            ['Nome', 'Parcela', 'Valor da Parcela', 'Status', 'Atualizado em'],
            participanteRows.map((rowData) => [
                rowData.nome,
                `${rowData.parcelaNumero}/${rowData.totalParcelas}`,
                formatCurrency(rowData.valorParcela),
                rowData.status === 'pago' ? 'Pago' : 'Pendente',
                rowData.atualizadoEm ? formatDateTime(rowData.atualizadoEm) : '-'
            ])
        );

        downloadFile(`sasv-participantes-${getFileDateStamp()}.csv`, csvContent, 'text/csv;charset=utf-8');
        showMessage('CSV de participantes exportado com sucesso.', 'success');
    }

    function exportDespesasCsv() {
        const despesasFiltradas = getFilteredDespesas();

        if (despesasFiltradas.length === 0) {
            showMessage('Nao ha lancamentos para exportar com o filtro atual.', 'error');
            return;
        }

        const csvContent = createCsvContent(
            ['Data', 'Descricao', 'Tipo', 'Valor'],
            despesasFiltradas.map((despesa) => [
                formatDate(despesa.data),
                despesa.descricao,
                despesa.tipo === 'entrada' ? 'Entrada' : 'Saida',
                formatCurrency(despesa.valor)
            ])
        );

        downloadFile(`sasv-despesas-${getFileDateStamp()}.csv`, csvContent, 'text/csv;charset=utf-8');
        showMessage('CSV de despesas exportado com sucesso.', 'success');
    }

    async function handleBackupImport(event) {
        const file = event.target.files && event.target.files[0];

        if (!file) {
            return;
        }

        try {
            const fileContent = await file.text();
            const parsedBackup = JSON.parse(fileContent);
            const normalizedBackup = normalizeBackupPayload(parsedBackup);

            if (!window.confirm('Importar este backup vai substituir os dados atuais salvos no navegador. Deseja continuar?')) {
                setBackupStatus('Importacao cancelada pelo usuario.', false);
                showMessage('Importacao cancelada.', 'info');
                return;
            }

            state.socios = normalizedBackup.socios;
            state.participantes = normalizedBackup.participantes;
            state.despesas = normalizedBackup.despesas;

            cacheCurrentStateLocally();
            queueStatePersistence();

            resetAllFilters();
            resetSocioForm();
            resetParticipanteForm();
            resetDespesaForm();
            renderAll();
            setBackupStatus(`Backup "${file.name}" importado com sucesso.`, false);
            showMessage('Backup importado com sucesso.', 'success');
        } catch (error) {
            console.error('Erro ao importar backup:', error);
            setBackupStatus('Nao foi possivel importar o backup. Verifique se o arquivo JSON esta no formato esperado.', true);
            showMessage('Nao foi possivel importar o backup JSON selecionado.', 'error');
        } finally {
            refs.inputImportarBackup.value = '';
        }
    }

    function handleReportSubmit(event) {
        event.preventDefault();

        const dataInicial = refs.reportDataInicial.value;
        const dataFinal = refs.reportDataFinal.value;

        if (dataInicial && dataFinal && dataInicial > dataFinal) {
            showMessage('A data inicial nao pode ser maior do que a data final.', 'error');
            return;
        }

        state.relatorio.dataInicial = dataInicial;
        state.relatorio.dataFinal = dataFinal;
        renderReport();
        showMessage('Relatorio por periodo atualizado.', 'info');
    }

    function clearReportFilter() {
        const hadFilter = Boolean(state.relatorio.dataInicial || state.relatorio.dataFinal);
        state.relatorio.dataInicial = '';
        state.relatorio.dataFinal = '';
        refs.reportForm.reset();
        renderReport();
        if (hadFilter) {
            showMessage('Filtro de relatorio removido.', 'info');
        }
    }

    function calculateDashboard() {
        const parcelasPagas = state.participantes.reduce((total, participante) => total + participante.pagamentos.length, 0);
        const totalParcelas = state.participantes.reduce((total, participante) => total + participante.parcelas, 0);
        const totalParticipantesRecebido = roundCurrency(
            state.participantes.reduce(
                (grandTotal, participante) => grandTotal + participante.pagamentos.reduce(
                    (subtotal, pagamento) => subtotal + pagamento.valorPago,
                    0
                ),
                0
            )
        );

        const totalEntradasAvulsas = roundCurrency(
            state.despesas
                .filter((item) => item.tipo === 'entrada')
                .reduce((total, item) => total + item.valor, 0)
        );

        const totalSaidas = roundCurrency(
            state.despesas
                .filter((item) => item.tipo === 'saida')
                .reduce((total, item) => total + item.valor, 0)
        );

        const totalEntradas = roundCurrency(totalParticipantesRecebido + totalEntradasAvulsas);
        const saldoAtual = roundCurrency(totalEntradas - totalSaidas);

        return {
            parcelasPagas,
            totalParcelas,
            totalEntradas,
            totalSaidas,
            saldoAtual
        };
    }

    function renderReport() {
        const report = calculatePeriodReport();

        refs.reportRecebidoParcelas.textContent = formatCurrency(report.totalRecebidoParcelas);
        refs.reportEntradasExtras.textContent = formatCurrency(report.totalEntradasExtras);
        refs.reportTotalEntradas.textContent = formatCurrency(report.totalEntradas);
        refs.reportTotalSaidas.textContent = formatCurrency(report.totalSaidas);
        refs.reportSaldo.textContent = formatCurrency(report.saldoPeriodo);
        refs.reportMovimentacoes.textContent = String(report.totalMovimentacoes);
        refs.reportPeriodLabel.textContent = buildReportLabel(report.dataInicial, report.dataFinal);
    }

    function calculatePeriodReport() {
        const { dataInicial, dataFinal } = state.relatorio;
        const pagamentosNoPeriodo = [];

        state.participantes.forEach((participante) => {
            participante.pagamentos.forEach((pagamento) => {
                const paymentDate = getLocalDateKey(pagamento.atualizadoEm);

                if (!paymentDate || !isDateWithinRange(paymentDate, dataInicial, dataFinal)) {
                    return;
                }

                pagamentosNoPeriodo.push({
                    participanteId: participante.id,
                    valorPago: pagamento.valorPago,
                    data: paymentDate
                });
            });
        });

        const despesasNoPeriodo = state.despesas.filter((despesa) => isDateWithinRange(despesa.data, dataInicial, dataFinal));
        const totalRecebidoParcelas = roundCurrency(pagamentosNoPeriodo.reduce((total, pagamento) => total + pagamento.valorPago, 0));
        const totalEntradasExtras = roundCurrency(
            despesasNoPeriodo
                .filter((despesa) => despesa.tipo === 'entrada')
                .reduce((total, despesa) => total + despesa.valor, 0)
        );
        const totalSaidas = roundCurrency(
            despesasNoPeriodo
                .filter((despesa) => despesa.tipo === 'saida')
                .reduce((total, despesa) => total + despesa.valor, 0)
        );
        const totalEntradas = roundCurrency(totalRecebidoParcelas + totalEntradasExtras);
        const saldoPeriodo = roundCurrency(totalEntradas - totalSaidas);

        return {
            dataInicial,
            dataFinal,
            totalRecebidoParcelas,
            totalEntradasExtras,
            totalEntradas,
            totalSaidas,
            saldoPeriodo,
            totalMovimentacoes: pagamentosNoPeriodo.length + despesasNoPeriodo.length
        };
    }

    function renderMovementChart(dashboard) {
        if (!refs.movementChartCanvas) {
            return;
        }

        if (typeof window.Chart !== 'function') {
            refs.movementChartCanvas.classList.add('hidden');
            refs.chartFallback.classList.remove('hidden');
            return;
        }

        refs.movementChartCanvas.classList.remove('hidden');
        refs.chartFallback.classList.add('hidden');

        if (movementChart) {
            movementChart.destroy();
        }

        const context = refs.movementChartCanvas.getContext('2d');

        movementChart = new window.Chart(context, {
            type: 'bar',
            data: {
                labels: ['Entradas', 'Saidas', 'Saldo'],
                datasets: [
                    {
                        label: 'Movimentacao financeira',
                        data: [dashboard.totalEntradas, dashboard.totalSaidas, dashboard.saldoAtual],
                        backgroundColor: [
                            'rgba(44, 165, 108, 0.65)',
                            'rgba(217, 83, 79, 0.65)',
                            'rgba(255, 140, 0, 0.65)'
                        ],
                        borderColor: [
                            'rgba(44, 165, 108, 1)',
                            'rgba(217, 83, 79, 1)',
                            'rgba(255, 140, 0, 1)'
                        ],
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label(context) {
                                return formatCurrency(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback(value) {
                                return formatCurrency(Number(value));
                            }
                        }
                    }
                }
            }
        });
    }

    function resetSocioForm() {
        refs.socioForm.reset();
        refs.socioId.value = '';
        refs.btnSalvarSocio.textContent = 'Cadastrar';
        refs.btnCancelarSocio.classList.add('hidden');
    }

    function resetParticipanteForm() {
        refs.participanteForm.reset();
        refs.participanteId.value = '';
        refs.btnSalvarParticipante.textContent = 'Cadastrar';
        refs.btnCancelarParticipante.classList.add('hidden');
    }

    function resetDespesaForm() {
        refs.despesaForm.reset();
        refs.despesaId.value = '';
        refs.btnSalvarDespesa.textContent = 'Salvar lancamento';
        refs.btnCancelarDespesa.classList.add('hidden');
        refs.dataDespesa.value = getTodayISODate();
        refs.tipoDespesa.value = 'saida';
    }

    async function loadStateFromApi() {
        return requestApi('/api/state');
    }

    function cacheCurrentStateLocally() {
        try {
            window.localStorage.setItem(STORAGE_KEYS.socios, JSON.stringify(state.socios));
            window.localStorage.setItem(STORAGE_KEYS.participantes, JSON.stringify(state.participantes));
            window.localStorage.setItem(STORAGE_KEYS.despesas, JSON.stringify(state.despesas));
        } catch (error) {
            console.error('Erro ao atualizar cache local:', error);
        }
    }

    function loadCollection(storageKey) {
        try {
            const rawValue = window.localStorage.getItem(storageKey);
            return rawValue ? JSON.parse(rawValue) : [];
        } catch (error) {
            console.error(`Erro ao carregar ${storageKey}:`, error);
            return [];
        }
    }

    function persistCollection(storageKey, collection) {
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(collection));
        } catch (error) {
            console.error(`Erro ao salvar ${storageKey}:`, error);
            showMessage('Nao foi possivel salvar os dados no navegador.', 'error');
        }

        queueStatePersistence();
    }

    function queueStatePersistence() {
        persistPromise = persistPromise
            .catch(() => undefined)
            .then(async () => {
                try {
                    await persistStateToApi();

                    if (state.storageMode !== 'api') {
                        state.storageMode = 'api';
                        updateStorageStatus('API local ativa.', 'success');
                        showMessage('Sincronizacao com a API local retomada.', 'success', {
                            title: 'API conectada',
                            duration: 2600
                        });
                    }
                } catch (error) {
                    console.warn('Falha ao sincronizar com a API local.', error);

                    if (state.storageMode !== 'local') {
                        state.storageMode = 'local';
                        updateStorageStatus('Modo local no navegador.', 'info');
                        showMessage('Nao foi possivel sincronizar com a API local. Os dados continuam no navegador.', 'info', {
                            title: 'Modo local',
                            duration: 4500
                        });
                    }
                }
            });
    }

    async function persistStateToApi() {
        return requestApi('/api/state', {
            method: 'PUT',
            body: JSON.stringify(buildCurrentStatePayload())
        });
    }

    function buildCurrentStatePayload() {
        return {
            socios: state.socios,
            participantes: state.participantes,
            despesas: state.despesas
        };
    }

    async function requestApi(endpoint, options = {}) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);
        const requestHeaders = {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(options.headers || {})
        };

        try {
            const response = await window.fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
                ...options,
                headers: requestHeaders,
                signal: controller.signal
            });
            const rawText = await response.text();
            const payload = rawText ? JSON.parse(rawText) : null;

            if (!response.ok) {
                throw new Error(payload && payload.error ? payload.error : `Falha na API (${response.status}).`);
            }

            return payload;
        } finally {
            window.clearTimeout(timeoutId);
        }
    }

    function resetAllFilters() {
        refs.filtroSocios.value = '';
        refs.filtroParticipantes.value = '';
        refs.filtroStatusParticipantes.value = 'todos';
        refs.filtroDespesas.value = '';
        refs.filtroTipoDespesas.value = 'todos';
        state.relatorio.dataInicial = '';
        state.relatorio.dataFinal = '';
        refs.reportForm.reset();
    }

    function normalizeSocios(collection) {
        if (!Array.isArray(collection)) {
            return [];
        }

        return collection
            .map((item) => ({
                id: Number(item.id) || generateId(),
                nome: String(item.nome || '').trim(),
                celular: String(item.celular || '').trim(),
                email: String(item.email || '').trim()
            }))
            .filter((item) => item.nome && item.celular && item.email);
    }

    function normalizeParticipantes(collection) {
        if (!Array.isArray(collection)) {
            return [];
        }

        return collection
            .map((item) => {
                const valorTotal = roundCurrency(Number(item.valorTotal));
                const parcelas = clampParcelas(Number(item.parcelas));
                const installmentValues = splitInstallments(valorTotal, parcelas);
                const pagamentos = Array.isArray(item.pagamentos)
                    ? item.pagamentos
                        .map((pagamento) => {
                            const numero = Number(pagamento.numero);

                            if (!Number.isInteger(numero) || numero < 1 || numero > parcelas) {
                                return null;
                            }

                            return {
                                numero,
                                valorPago: installmentValues[numero - 1],
                                atualizadoEm: pagamento.atualizadoEm || new Date().toISOString()
                            };
                        })
                        .filter(Boolean)
                    : [];

                return {
                    id: Number(item.id) || generateId(),
                    nome: String(item.nome || '').trim(),
                    valorTotal,
                    parcelas,
                    pagamentos: uniquePayments(pagamentos)
                };
            })
            .filter((item) => item.nome && item.valorTotal > 0);
    }

    function normalizeDespesas(collection) {
        if (!Array.isArray(collection)) {
            return [];
        }

        return collection
            .map((item) => ({
                id: Number(item.id) || generateId(),
                descricao: String(item.descricao || '').trim(),
                tipo: item.tipo === 'entrada' ? 'entrada' : 'saida',
                valor: roundCurrency(Number(item.valor)),
                data: item.data || getTodayISODate()
            }))
            .filter((item) => item.descricao && item.valor > 0 && item.data);
    }

    function normalizeBackupPayload(payload) {
        const hasCollections = payload && typeof payload === 'object' && (
            Array.isArray(payload.socios) ||
            Array.isArray(payload.participantes) ||
            Array.isArray(payload.despesas)
        );

        if (!hasCollections) {
            throw new Error('Backup sem colecoes reconhecidas.');
        }

        return {
            socios: normalizeSocios(payload.socios || []),
            participantes: normalizeParticipantes(payload.participantes || []),
            despesas: normalizeDespesas(payload.despesas || [])
        };
    }

    function getFilteredSocios() {
        const query = normalizeSearchValue(refs.filtroSocios.value);
        const sociosOrdenados = [...state.socios].sort((left, right) => left.nome.localeCompare(right.nome, 'pt-BR'));

        if (!query) {
            return sociosOrdenados;
        }

        return sociosOrdenados.filter((socio) => normalizeSearchValue(`${socio.nome} ${socio.celular} ${socio.email}`).includes(query));
    }

    function getFilteredParticipanteRows() {
        const query = normalizeSearchValue(refs.filtroParticipantes.value);
        const statusFilter = refs.filtroStatusParticipantes.value;
        const participantesOrdenados = [...state.participantes].sort((left, right) => left.nome.localeCompare(right.nome, 'pt-BR'));
        const rows = [];

        participantesOrdenados.forEach((participante) => {
            const searchBase = normalizeSearchValue(participante.nome);

            if (query && !searchBase.includes(query)) {
                return;
            }

            const installmentValues = splitInstallments(participante.valorTotal, participante.parcelas);

            for (let parcelaNumero = 1; parcelaNumero <= participante.parcelas; parcelaNumero += 1) {
                const pagamento = participante.pagamentos.find((item) => item.numero === parcelaNumero);
                const status = pagamento ? 'pago' : 'pendente';

                if (statusFilter !== 'todos' && statusFilter !== status) {
                    continue;
                }

                rows.push({
                    participanteId: participante.id,
                    nome: participante.nome,
                    parcelaNumero,
                    totalParcelas: participante.parcelas,
                    valorParcela: installmentValues[parcelaNumero - 1],
                    status,
                    atualizadoEm: pagamento ? pagamento.atualizadoEm : ''
                });
            }
        });

        return rows;
    }

    function getFilteredDespesas() {
        const query = normalizeSearchValue(refs.filtroDespesas.value);
        const typeFilter = refs.filtroTipoDespesas.value;
        const despesasOrdenadas = [...state.despesas].sort((left, right) => right.data.localeCompare(left.data));

        return despesasOrdenadas.filter((despesa) => {
            const matchesType = typeFilter === 'todos' || despesa.tipo === typeFilter;

            if (!matchesType) {
                return false;
            }

            if (!query) {
                return true;
            }

            const searchBase = normalizeSearchValue(`${despesa.descricao} ${despesa.data} ${formatDate(despesa.data)}`);
            return searchBase.includes(query);
        });
    }

    function uniquePayments(payments) {
        const paymentMap = new Map();

        payments.forEach((payment) => {
            paymentMap.set(payment.numero, payment);
        });

        return [...paymentMap.values()].sort((left, right) => left.numero - right.numero);
    }

    function splitInstallments(totalValue, totalInstallments) {
        const parcelas = clampParcelas(totalInstallments);
        const totalCents = Math.round(roundCurrency(totalValue) * 100);
        const baseValue = Math.floor(totalCents / parcelas);
        const remainder = totalCents % parcelas;
        const values = [];

        for (let index = 0; index < parcelas; index += 1) {
            const cents = baseValue + (index < remainder ? 1 : 0);
            values.push(cents / 100);
        }

        return values;
    }

    function clampParcelas(value) {
        if (!Number.isInteger(value)) {
            return 1;
        }

        return Math.min(Math.max(value, 1), 10);
    }

    function roundCurrency(value) {
        return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
    }

    function formatCurrency(value) {
        return currencyFormatter.format(roundCurrency(value));
    }

    function formatDate(value) {
        const date = new Date(`${value}T00:00:00`);
        return Number.isNaN(date.getTime()) ? '-' : dateFormatter.format(date);
    }

    function formatDateTime(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? '-' : dateTimeFormatter.format(date);
    }

    function normalizeSearchValue(value) {
        return String(value || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    function isDateWithinRange(dateValue, startDate, endDate) {
        if (!dateValue) {
            return false;
        }

        if (startDate && dateValue < startDate) {
            return false;
        }

        if (endDate && dateValue > endDate) {
            return false;
        }

        return true;
    }

    function getLocalDateKey(value) {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return '';
        }

        return toLocalIsoDate(date);
    }

    function buildReportLabel(dataInicial, dataFinal) {
        if (dataInicial && dataFinal) {
            return `Periodo aplicado: ${formatDate(dataInicial)} ate ${formatDate(dataFinal)}.`;
        }

        if (dataInicial) {
            return `Periodo aplicado: a partir de ${formatDate(dataInicial)}.`;
        }

        if (dataFinal) {
            return `Periodo aplicado: ate ${formatDate(dataFinal)}.`;
        }

        return 'Exibindo todo o historico.';
    }

    function setBackupStatus(message, isError) {
        refs.backupStatus.textContent = message;
        refs.backupStatus.classList.remove('hidden');
        refs.backupStatus.classList.remove('helper-text-success', 'helper-text-error');
        refs.backupStatus.classList.add(isError ? 'helper-text-error' : 'helper-text-success');
    }

    function updateStorageStatus(message, tone = 'info') {
        if (!refs.storageStatus) {
            return;
        }

        refs.storageStatus.textContent = `Armazenamento: ${message}`;
        refs.storageStatus.classList.remove('helper-text-success', 'helper-text-error');

        if (tone === 'success') {
            refs.storageStatus.classList.add('helper-text-success');
        } else if (tone === 'error') {
            refs.storageStatus.classList.add('helper-text-error');
        }
    }

    function showMessage(message, type = 'info', options = {}) {
        if (!refs.appMessages) {
            return;
        }

        const titleMap = {
            success: 'Sucesso',
            error: 'Atencao',
            info: 'Aviso'
        };
        const toast = document.createElement('article');
        const duration = Number.isFinite(options.duration)
            ? options.duration
            : type === 'error'
                ? 5500
                : 3200;

        toast.className = `toast toast-${type}`;
        toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
        toast.innerHTML = `
            <strong class="toast-title">${escapeHtml(options.title || titleMap[type] || 'Mensagem')}</strong>
            <p class="toast-text">${escapeHtml(message)}</p>
        `;

        refs.appMessages.appendChild(toast);

        if (refs.appMessages.childElementCount > 4) {
            removeMessage(refs.appMessages.firstElementChild);
        }

        window.setTimeout(() => removeMessage(toast), duration);
    }

    function removeMessage(messageElement) {
        if (!messageElement || !messageElement.parentElement) {
            return;
        }

        messageElement.parentElement.removeChild(messageElement);
    }

    function createCsvContent(headers, rows) {
        const csvRows = [headers, ...rows]
            .map((columns) => columns.map(escapeCsvValue).join(';'))
            .join('\r\n');

        return `\uFEFF${csvRows}`;
    }

    function escapeCsvValue(value) {
        const stringValue = String(value ?? '');
        const sanitizedValue = stringValue.replaceAll('"', '""');

        if (/[;"\r\n]/.test(sanitizedValue)) {
            return `"${sanitizedValue}"`;
        }

        return sanitizedValue;
    }

    function downloadFile(fileName, content, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const objectUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(objectUrl);
    }

    function escapeHtml(value) {
        return String(value)
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;');
    }

    function createEmptyRow(totalColumns, message) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = totalColumns;
        cell.className = 'empty-state';
        cell.textContent = message;
        row.appendChild(cell);
        return row;
    }

    function getTodayISODate() {
        return toLocalIsoDate(new Date());
    }

    function getFileDateStamp() {
        const localDate = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000);
        return localDate.toISOString().replaceAll(':', '-').replace('T', '_').slice(0, 19);
    }

    function toLocalIsoDate(date) {
        const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return localDate.toISOString().split('T')[0];
    }

    function generateId() {
        return Date.now() + Math.floor(Math.random() * 1000);
    }
});
