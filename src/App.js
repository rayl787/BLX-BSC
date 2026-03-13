import React, { useState, useRef, useCallback } from "react";

// ─── THEMES ──────────────────────────────────────────────────────────────────
const DARK = {
  bg:'#0b1628',sidebar:'#0d1e38',panel:'#0f2040',card:'#112244',
  border:'rgba(255,255,255,0.07)',borderBlue:'rgba(41,110,200,0.35)',
  blue:'#296ec8',blueLight:'#4a8fd4',blueDim:'rgba(41,110,200,0.15)',
  text:'#e8eef8',textMid:'#8a9ab8',textDim:'#4a5a78',
  green:'#2ea87e',red:'#d94f4f',amber:'#d4922a',
  inputBg:'rgba(255,255,255,0.05)',numBg:'rgba(41,110,200,0.1)',
};
const LIGHT = {
  bg:'#f0f4fa',sidebar:'#ffffff',panel:'#e8edf7',card:'#ffffff',
  border:'rgba(0,0,0,0.08)',borderBlue:'rgba(41,110,200,0.25)',
  blue:'#1a5cb8',blueLight:'#296ec8',blueDim:'rgba(41,110,200,0.1)',
  text:'#0f1f3d',textMid:'#3a4f72',textDim:'#7a8faa',
  green:'#1e8a60',red:'#c03535',amber:'#b87820',
  inputBg:'rgba(0,0,0,0.04)',numBg:'rgba(41,110,200,0.07)',
};

// ─── PERSPECTIVES ─────────────────────────────────────────────────────────────
const PERSPECTIVES = [
  { id:'financiera',  label:'Financiera',                   short:'FIN', accent:'#296ec8', defaultWeight:37.5 },
  { id:'clientes',    label:'Clientes y Stakeholders',      short:'CLI', accent:'#2ea87e', defaultWeight:15   },
  { id:'procesos',    label:'Procesos y Control de Riesgos',short:'PRO', accent:'#7c5cbf', defaultWeight:17.5 },
  { id:'aprendizaje', label:'Aprendizaje, Desarrollo & ESG',short:'APR', accent:'#2196c4', defaultWeight:30   },
];

// ─── KPI CATALOG ──────────────────────────────────────────────────────────────
// Each entry is a fully-specified Data Object.  'apiEndpoint' is the system
// address that will be polled when type === 'auto'.  'formula' is shown as
// documentation to the user during setup.
const KPI_CATALOG = [
  // ── Financiera ───────────────────────────────────────────────────────────
  { id:'cat_f01', code:'FIN-01', perspective:'financiera',
    title:'Retorno sobre Patrimonio (RoAE)',
    description:'Rentabilidad neta generada sobre el patrimonio promedio de accionistas.',
    unit:'%', frequency:'quarterly', type:'auto',
    source:'Core Banking · Finanzas', apiEndpoint:'/api/v1/finance/roae',
    formula:'Utilidad Neta / Patrimonio Promedio × 100',
    tags:['rentabilidad','capital'] },

  { id:'cat_f02', code:'FIN-02', perspective:'financiera',
    title:'Índice de Eficiencia Operativa',
    description:'Relación entre gastos operativos y margen bruto financiero.',
    unit:'%', frequency:'monthly', type:'auto',
    source:'Core Banking · Finanzas', apiEndpoint:'/api/v1/finance/efficiency-ratio',
    formula:'Gastos Operativos / Margen Bruto × 100',
    tags:['eficiencia','costos'] },

  { id:'cat_f03', code:'FIN-03', perspective:'financiera',
    title:'Net Interest Spread (NIS)',
    description:'Diferencial entre tasa activa promedio y tasa pasiva promedio.',
    unit:'%', frequency:'monthly', type:'auto',
    source:'Core Banking · Tesorería', apiEndpoint:'/api/v1/treasury/nis',
    formula:'Tasa Activa Promedio − Tasa Pasiva Promedio',
    tags:['margen','tesorería'] },

  { id:'cat_f04', code:'FIN-04', perspective:'financiera',
    title:'RAROC (Risk-Adjusted Return on Capital)',
    description:'Rentabilidad ajustada por riesgo sobre el capital económico asignado.',
    unit:'%', frequency:'quarterly', type:'auto',
    source:'Risk Management System', apiEndpoint:'/api/v1/risk/raroc',
    formula:'(Ingreso Neto − Pérdida Esperada) / Capital Económico',
    tags:['riesgo','rentabilidad'] },

  { id:'cat_f05', code:'FIN-05', perspective:'financiera',
    title:'Crecimiento de Cartera de Créditos',
    description:'Variación porcentual del saldo de cartera total vs período anterior.',
    unit:'%', frequency:'monthly', type:'auto',
    source:'Core Banking · Crédito', apiEndpoint:'/api/v1/credit/portfolio-growth',
    formula:'(Cartera Actual − Cartera Anterior) / Cartera Anterior × 100',
    tags:['cartera','crecimiento'] },

  { id:'cat_f06', code:'FIN-06', perspective:'financiera',
    title:'Saldo Promedio de Depósitos',
    description:'Saldo promedio de depósitos captados incluyendo certificados.',
    unit:'US$MM', frequency:'monthly', type:'auto',
    source:'Core Banking · Pasivos', apiEndpoint:'/api/v1/liabilities/avg-deposits',
    formula:'Σ Saldo Diario / Días del Período',
    tags:['fondeo','depósitos'] },

  { id:'cat_f07', code:'FIN-07', perspective:'financiera',
    title:'Comisiones e Ingresos No Financieros',
    description:'Total de comisiones, honorarios y otros ingresos a terceros.',
    unit:'US$MM', frequency:'monthly', type:'auto',
    source:'Core Banking · Finanzas', apiEndpoint:'/api/v1/finance/fee-income',
    formula:'Σ Comisiones + Honorarios + Otros Ingresos',
    tags:['comisiones','ingresos'] },

  // ── Clientes y Stakeholders ───────────────────────────────────────────────
  { id:'cat_c01', code:'CLI-01', perspective:'clientes',
    title:'NPS Clientes Externos',
    description:'Net Promoter Score de clientes externos encuestados trimestralmente.',
    unit:'Índice', frequency:'quarterly', type:'survey',
    source:'CRM · Survey Tool', apiEndpoint:'/api/v1/crm/nps-external',
    formula:'% Promotores − % Detractores',
    tags:['satisfacción','nps'] },

  { id:'cat_c02', code:'CLI-02', perspective:'clientes',
    title:'Clientes Nuevos y Reactivados',
    description:'Número de clientes nuevos o reactivados en el período.',
    unit:'#', frequency:'monthly', type:'survey',
    source:'CRM · Onboarding', apiEndpoint:'/api/v1/crm/new-clients',
    formula:'Suma de incorporaciones y reactivaciones del período',
    tags:['clientes','crecimiento'] },

  { id:'cat_c03', code:'CLI-03', perspective:'clientes',
    title:'Crosselling — Productos por Cliente',
    description:'Promedio de productos activos por cliente principal.',
    unit:'#', frequency:'quarterly', type:'auto',
    source:'CRM · Analytics', apiEndpoint:'/api/v1/crm/cross-sell-ratio',
    formula:'Σ Productos Activos / Clientes Principales',
    tags:['crosselling','penetración'] },

  { id:'cat_c04', code:'CLI-04', perspective:'clientes',
    title:'Tasa de Retención de Clientes',
    description:'Porcentaje de clientes activos mantenidos vs período anterior.',
    unit:'%', frequency:'quarterly', type:'auto',
    source:'CRM · Analytics', apiEndpoint:'/api/v1/crm/retention-rate',
    formula:'(Clientes Final − Nuevos) / Clientes Inicio × 100',
    tags:['retención','clientes'] },

  // ── Procesos y Control de Riesgos ─────────────────────────────────────────
  { id:'cat_p01', code:'PRO-01', perspective:'procesos',
    title:'NPS Usuarios Internos — Procesos',
    description:'Net Promoter Score de usuarios internos sobre calidad de procesos.',
    unit:'%', frequency:'semi-annual', type:'survey',
    source:'RRHH · Survey Tool', apiEndpoint:'/api/v1/hr/nps-processes',
    formula:'% Satisfechos − % Insatisfechos',
    tags:['procesos','satisfacción interna'] },

  { id:'cat_p02', code:'PRO-02', perspective:'procesos',
    title:'Ratio de Cartera Vencida (NPL)',
    description:'Proporción de préstamos en mora sobre cartera total.',
    unit:'%', frequency:'monthly', type:'auto',
    source:'Risk Management System', apiEndpoint:'/api/v1/risk/npl-ratio',
    formula:'Cartera Vencida >30 días / Cartera Total × 100',
    tags:['riesgo','morosidad'] },

  { id:'cat_p03', code:'PRO-03', perspective:'procesos',
    title:'Cumplimiento de Proyectos Estratégicos',
    description:'Porcentaje de proyectos estratégicos sin retrasos en el período.',
    unit:'%', frequency:'quarterly', type:'survey',
    source:'PMO · Project Tool', apiEndpoint:'/api/v1/pmo/on-time-rate',
    formula:'Proyectos a tiempo / Total Proyectos × 100',
    tags:['proyectos','cumplimiento'] },

  { id:'cat_p04', code:'PRO-04', perspective:'procesos',
    title:'Índice de Incidentes Operacionales',
    description:'Número de incidentes operacionales críticos registrados en el período.',
    unit:'#', frequency:'monthly', type:'auto',
    source:'Risk Management System', apiEndpoint:'/api/v1/risk/op-incidents',
    formula:'Σ Incidentes Severidad Alta + Media por período',
    tags:['riesgo operacional','incidentes'] },

  // ── Aprendizaje, Desarrollo & ESG ─────────────────────────────────────────
  { id:'cat_a01', code:'APR-01', perspective:'aprendizaje',
    title:'Great Place to Work (GPTW) Score',
    description:'Puntaje de clima organizacional según encuesta GPTW anual.',
    unit:'Escala 0-100', frequency:'annual', type:'survey',
    source:'RRHH · GPTW', apiEndpoint:'/api/v1/hr/gptw-score',
    formula:'Puntaje ponderado de encuesta GPTW oficial',
    tags:['clima','cultura'] },

  { id:'cat_a02', code:'APR-02', perspective:'aprendizaje',
    title:'Ejecución Portafolio de Proyectos',
    description:'Porcentaje de ejecución del portafolio estratégico vs plan.',
    unit:'%', frequency:'quarterly', type:'survey',
    source:'PMO · Project Tool', apiEndpoint:'/api/v1/pmo/portfolio-exec',
    formula:'Entregables Completados / Entregables Planificados × 100',
    tags:['ejecución','portafolio'] },

  { id:'cat_a03', code:'APR-03', perspective:'aprendizaje',
    title:'Ejecución Presupuesto Stratex',
    description:'Nivel de ejecución del presupuesto de inversión estratégica.',
    unit:'%', frequency:'monthly', type:'auto',
    source:'Finanzas · ERP', apiEndpoint:'/api/v1/finance/stratex-exec',
    formula:'Gasto Stratex Real / Presupuesto Stratex × 100',
    tags:['presupuesto','ejecución'] },

  { id:'cat_a04', code:'APR-04', perspective:'aprendizaje',
    title:'Horas de Capacitación por Empleado',
    description:'Promedio de horas de formación y desarrollo por colaborador.',
    unit:'Horas', frequency:'quarterly', type:'auto',
    source:'RRHH · LMS', apiEndpoint:'/api/v1/hr/training-hours',
    formula:'Σ Horas Capacitación / Headcount Promedio',
    tags:['formación','desarrollo'] },

  { id:'cat_a05', code:'APR-05', perspective:'aprendizaje',
    title:'Índice de Huella de Carbono',
    description:'Toneladas de CO₂ equivalente emitidas por el banco en el período.',
    unit:'tCO₂e', frequency:'annual', type:'survey',
    source:'ESG · Sustainability', apiEndpoint:'/api/v1/esg/carbon-footprint',
    formula:'Σ Emisiones Directas + Indirectas (Scope 1+2)',
    tags:['ESG','sostenibilidad'] },
];

// ─── ORG HIERARCHY ────────────────────────────────────────────────────────────
const INIT_NODES = [
  { id:'bod',  role:'Directorio',           label:'Junta Directiva',                 parentId:null  },
  { id:'ceo',  role:'Presidente Ejecutivo', label:'Gerencia General',                parentId:'bod' },
  { id:'vpe1', role:'VP Ejecutivo',         label:'Banca Empresarial & Tesorería',   parentId:'ceo' },
];

// ─── PRE-LOADED OBJECTIVES ────────────────────────────────────────────────────
const INIT_OBJECTIVES = {
  ceo: [
    { id:'cf1', perspective:'financiera', linkedParentId:null,
      title:'F1. Rentabilidad',
      desc:'Alcanzar utilidad de $176MM con margen de préstamos s/tasa base a 3.05% y crecimiento de comisiones a $30.6MM',
      kpis:[
        { id:'cf1k1', title:'RoAE',                                                  target:'14.02%',    type:'auto'  , shared:false, sharedWith:[] },
        { id:'cf1k2', title:'Honorarios, comisiones y otros ingresos a terceros',    target:'US$30.6MM', type:'auto'  , shared:false, sharedWith:[] },
        { id:'cf1k3', title:'NIS (Net Interest Spread)',                              target:'1.72%',     type:'auto'  , shared:false, sharedWith:[] },
      ]},
    { id:'cf2', perspective:'financiera', linkedParentId:null,
      title:'F2. Cartera Crediticia',
      desc:'Incremento moderado +8% YoY y continuar diversificación de cartera',
      kpis:[
        { id:'cf2k1', title:'RAROC – Contribución directa ajustada por capital',     target:'17.7%',     type:'auto'  , shared:false, sharedWith:[] },
      ]},
    { id:'cf3', perspective:'financiera', linkedParentId:null,
      title:'F3. Fondeo',
      desc:'Asegurar disponibilidad a márgenes competitivos a 80pbs, crecimiento depósitos +15%',
      kpis:[
        { id:'cf3k1', title:'Saldo promedio de depósitos (incl. YCDs) según presupuesto', target:'US$4,578MM', type:'auto', shared:false, sharedWith:[] },
      ]},
    { id:'cf4', perspective:'financiera', linkedParentId:null,
      title:'F4. Eficiencia',
      desc:'Alcanzar nivel de eficiencia del presupuesto en 29.4%',
      kpis:[
        { id:'cf4k1', title:'Índice de Eficiencia (mantener nivel presupuesto o inferior)', target:'≤29.4%', type:'auto', shared:false, sharedWith:[] },
      ]},
    { id:'cc1', perspective:'clientes', linkedParentId:null,
      title:'C1. Cartera de Clientes',
      desc:'Diversificar clientes comerciales con productos de activos y pasivos',
      kpis:[
        { id:'cc1k1', title:'Clientes nuevos y reactivados – Cartera Comercial',     target:'36',        type:'survey', shared:false, sharedWith:[] },
        { id:'cc1k2', title:'Clientes nuevos y reactivados – Depósitos Pasivos',     target:'30',        type:'survey', shared:false, sharedWith:[] },
        { id:'cc1k3', title:'Crosselling – Nº de productos por cliente principal',   target:'1.6',       type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'cc2', perspective:'clientes', linkedParentId:null,
      title:'C2. Valor al Cliente – Iniciativas Comerciales',
      desc:'Potenciar negocio base e incrementar comisiones con nuevas herramientas digitales',
      kpis:[
        { id:'cc2k1', title:'E202325 – Implementar Corresponsalía (Build)',          target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'cp2', perspective:'procesos', linkedParentId:null,
      title:'P2. Excelencia Operacional – Optimizar Procesos',
      desc:'Optimizar procesos y control de riesgos con calidad y eficiencia',
      kpis:[
        { id:'cp2k1', title:'NPS usuarios internos – Gobierno de la Información',   target:'57%',       type:'survey', shared:false, sharedWith:[] },
        { id:'cp2k2', title:'NPS usuarios internos – Procesos',                     target:'61%',       type:'survey', shared:false, sharedWith:[] },
        { id:'cp2k3', title:'E202324 – Gestión del Ciclo de Vida de Productos',     target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'cp3', perspective:'procesos', linkedParentId:null,
      title:'P3. Tecnología y Sistemas',
      desc:'Implementar estrategia de TI y asegurar acompañamiento a proyectos estratégicos',
      kpis:[
        { id:'cp3k1', title:'E202212 – Solución tecnológica Tesorería 2.0',         target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
        { id:'cp3k2', title:'E202307 – Proceso Working Capital Solutions',           target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
        { id:'cp3k3', title:'E202316 – Gestión de Información (Data Management)',   target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'ca1', perspective:'aprendizaje', linkedParentId:null,
      title:'A1. Capital Humano',
      desc:'Asegurar headcount adecuado, competencias, motivación y GPTW ≥90%',
      kpis:[
        { id:'ca1k1', title:'Clima organizacional Banco/Área (GPTW)',               target:'90 (Escala)',type:'survey', shared:false, sharedWith:[] },
        { id:'ca1k2', title:'E202401 – Redefinir Layout de Oficinas / Facility Mgmt',target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'ca2', perspective:'aprendizaje', linkedParentId:null,
      title:'A2. Capacidad de Ejecución',
      desc:'Desarrollar liderazgo, cultura de ejecución y cooperación, planificación y control',
      kpis:[
        { id:'ca2k1', title:'Ejecución Portafolio de Proyectos 2024',               target:'100%',      type:'survey', shared:false, sharedWith:[] },
        { id:'ca2k2', title:'Ejecución Presupuesto Stratex 2024',                   target:'100%',      type:'survey', shared:false, sharedWith:[] },
        { id:'ca2k3', title:'Comunicación Plan Estratégico 2024-2026 y Seguimiento',target:'3 (Escala)',type:'survey', shared:false, sharedWith:[] },
      ]},
  ],
  vpe1: [
    { id:'vf1', perspective:'financiera', linkedParentId:'cf1',
      title:'F1. Rentabilidad',
      desc:'Apalancar la rentabilidad del banco a través de la gestión del margen y comisiones',
      kpis:[
        { id:'vf1k1', title:'RoAE',                                                  target:'14.02%',    type:'auto'  , shared:false, sharedWith:[] },
        { id:'vf1k2', title:'Honorarios, comisiones y otros ingresos a terceros',    target:'US$30.6MM', type:'auto'  , shared:false, sharedWith:[] },
        { id:'vf1k3', title:'NIS (Net Interest Spread)',                              target:'1.72%',     type:'auto'  , shared:false, sharedWith:[] },
      ]},
    { id:'vf2', perspective:'financiera', linkedParentId:'cf2',
      title:'F2. Cartera Crediticia',
      desc:'Contribuir al crecimiento moderado de cartera y diversificación',
      kpis:[
        { id:'vf2k1', title:'RAROC – Contribución directa ajustada por capital',     target:'17.7%',     type:'auto'  , shared:false, sharedWith:[] },
      ]},
    { id:'vf3', perspective:'financiera', linkedParentId:'cf3',
      title:'F3. Fondeo',
      desc:'Gestión del fondeo y captación de depósitos para apoyar el plan de negocios',
      kpis:[
        { id:'vf3k1', title:'Saldo promedio de depósitos (incl. YCDs) según presupuesto', target:'US$4,578MM', type:'auto', shared:false, sharedWith:[] },
      ]},
    { id:'vf4', perspective:'financiera', linkedParentId:'cf4',
      title:'F4. Eficiencia',
      desc:'Contribuir al control de gastos y eficiencia operativa del área',
      kpis:[
        { id:'vf4k1', title:'Índice de Eficiencia (mantener nivel presupuesto o inferior)', target:'≤29.4%', type:'auto', shared:false, sharedWith:[] },
      ]},
    { id:'vc1', perspective:'clientes', linkedParentId:'cc1',
      title:'C1. Cartera de Clientes',
      desc:'Originación y diversificación de clientes con productos activos y pasivos',
      kpis:[
        { id:'vc1k1', title:'Clientes nuevos y reactivados – Cartera Comercial',     target:'36',        type:'survey', shared:false, sharedWith:[] },
        { id:'vc1k2', title:'Clientes nuevos y reactivados – Depósitos Pasivos',     target:'30',        type:'survey', shared:false, sharedWith:[] },
        { id:'vc1k3', title:'Crosselling – Nº de productos por cliente principal',   target:'1.6',       type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'vc2', perspective:'clientes', linkedParentId:'cc2',
      title:'C2. Valor al Cliente – Iniciativas Comerciales',
      desc:'Implementar nuevas iniciativas y herramientas para potenciar el negocio',
      kpis:[
        { id:'vc2k1', title:'E202325 – Implementar Corresponsalía (Build)',          target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'vp2', perspective:'procesos', linkedParentId:'cp2',
      title:'P2. Excelencia Operacional – Optimizar Procesos',
      desc:'Optimizar procesos de área y contribuir a control de riesgos',
      kpis:[
        { id:'vp2k1', title:'NPS usuarios internos – Gobierno de la Información',   target:'57%',       type:'survey', shared:false, sharedWith:[] },
        { id:'vp2k2', title:'NPS usuarios internos – Procesos',                     target:'61%',       type:'survey', shared:false, sharedWith:[] },
        { id:'vp2k3', title:'E202324 – Gestión del Ciclo de Vida de Productos',     target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'vp3', perspective:'procesos', linkedParentId:'cp3',
      title:'P3. Tecnología y Sistemas',
      desc:'Liderar y apoyar la implementación de proyectos tecnológicos estratégicos',
      kpis:[
        { id:'vp3k1', title:'E202212 – Solución tecnológica Tesorería 2.0',         target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
        { id:'vp3k2', title:'E202307 – Proceso Working Capital Solutions',           target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
        { id:'vp3k3', title:'E202316 – Gestión de Información (Data Management)',   target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'va1', perspective:'aprendizaje', linkedParentId:'ca1',
      title:'A1. Capital Humano',
      desc:'Gestionar el equipo con foco en clima, desarrollo y cobertura de posiciones',
      kpis:[
        { id:'va1k1', title:'Clima organizacional del Área (GPTW)',                 target:'90 (Escala)',type:'survey', shared:false, sharedWith:[] },
        { id:'va1k2', title:'E202401 – Redefinir Layout de Oficinas / Facility Mgmt',target:'0% retraso',type:'survey', shared:false, sharedWith:[] },
      ]},
    { id:'va2', perspective:'aprendizaje', linkedParentId:'ca2',
      title:'A2. Capacidad de Ejecución',
      desc:'Ejecutar portafolio de proyectos y presupuesto Stratex según plan',
      kpis:[
        { id:'va2k1', title:'Ejecución Portafolio de Proyectos 2024',               target:'100%',      type:'survey', shared:false, sharedWith:[] },
        { id:'va2k2', title:'Ejecución Presupuesto Stratex 2024',                   target:'100%',      type:'survey', shared:false, sharedWith:[] },
        { id:'va2k3', title:'Comunicación Plan Estratégico 2024-2026 y Seguimiento',target:'3 (Escala)',type:'survey', shared:false, sharedWith:[] },
      ]},
  ],
};

const INIT_OBJ_WEIGHTS = {
  cf1:47,cf2:13,cf3:13,cf4:27,
  cc1:67,cc2:33,
  cp2:43,cp3:57,
  ca1:33,ca2:67,
  vf1:47,vf2:13,vf3:13,vf4:27,
  vc1:67,vc2:33,
  vp2:43,vp3:57,
  va1:33,va2:67,
};

const INIT_KPI_WEIGHTS = {
  cf1k1:43,cf1k2:29,cf1k3:28,
  cf2k1:100,cf3k1:100,cf4k1:100,
  cc1k1:25,cc1k2:25,cc1k3:50,
  cc2k1:100,
  cp2k1:17,cp2k2:17,cp2k3:66,
  cp3k1:25,cp3k2:25,cp3k3:50,
  ca1k1:75,ca1k2:25,
  ca2k1:38,ca2k2:37,ca2k3:25,
  vf1k1:43,vf1k2:29,vf1k3:28,
  vf2k1:100,vf3k1:100,vf4k1:100,
  vc1k1:25,vc1k2:25,vc1k3:50,
  vc2k1:100,
  vp2k1:17,vp2k2:17,vp2k3:66,
  vp3k1:25,vp3k2:25,vp3k3:50,
  va1k1:75,va1k2:25,
  va2k1:38,va2k2:37,va2k3:25,
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function getNodesHierarchical(nodes) {
  const result = [];
  function walk(parentId, depth) {
    nodes.filter(n=>n.parentId===parentId).forEach(n => {
      result.push({...n, depth});
      walk(n.id, depth+1);
    });
  }
  nodes.filter(n=>!n.parentId).forEach(n => {
    result.push({...n, depth:0});
    walk(n.id, 1);
  });
  return result;
}

// ─── SMALL COMPONENTS ─────────────────────────────────────────────────────────
function ThemeToggle({ dark, onToggle, C }) {
  return (
    <button onClick={onToggle} style={{ display:'flex',alignItems:'center',gap:7,padding:'4px 10px',background:dark?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.06)',border:`1px solid ${C.border}`,borderRadius:20,cursor:'pointer' }}>
      <span style={{fontSize:12}}>{dark?'🌙':'☀️'}</span>
      <div style={{ width:28,height:15,borderRadius:10,position:'relative',background:dark?'#296ec8':'#c0cce0',transition:'background 0.25s' }}>
        <div style={{ position:'absolute',top:2,left:dark?14:2,width:11,height:11,borderRadius:'50%',background:'#fff',transition:'left 0.25s',boxShadow:'0 1px 3px rgba(0,0,0,0.3)' }}/>
      </div>
      <span style={{ fontSize:10,fontWeight:600,color:C.textMid,letterSpacing:0.5 }}>{dark?'DARK':'LIGHT'}</span>
    </button>
  );
}
function WeightPill({ total, C }) {
  const ok = Math.abs(total-100)<0.5;
  const col = ok?C.green:total>100?C.red:C.amber;
  return <span style={{ fontSize:10,color:col,background:`${col}18`,padding:'1px 6px',borderRadius:10,border:`1px solid ${col}33`,whiteSpace:'nowrap' }}>{total}%{!ok&&' !'}</span>;
}
function NumInput({ value, onChange, C }) {
  return (
    <input type="number" min="0" max="100" value={value}
      onChange={e=>onChange(Number(e.target.value))}
      onClick={e=>e.stopPropagation()}
      style={{ width:46,background:C.numBg,border:`1px solid ${C.borderBlue}`,borderRadius:3,padding:'2px 4px',color:C.blueLight,fontSize:11,textAlign:'center',outline:'none',fontFamily:'inherit' }}
    />
  );
}

// ─── ORG CHART — single node recursive renderer ───────────────────────────────
// Weight bar mini component for org chart
function MiniWeightBar({ value, max=100, color }) {
  const pct = Math.min(100, Math.round((value/max)*100));
  return (
    <div style={{ flex:1,height:3,background:'rgba(255,255,255,0.08)',borderRadius:2,overflow:'hidden',minWidth:30 }}>
      <div style={{ height:'100%',width:`${pct}%`,background:color,borderRadius:2,transition:'width 0.3s' }}/>
    </div>
  );
}

function OrgNode({ nodeId, nodes, objectives, perspectives, collapsed, onToggle,
                   objWeights, kpiWeights, C, darkMode, drillMode,
                   selectedSharedId, onSelectShared, highlightedNodeIds }) {
  const node = nodes.find(n=>n.id===nodeId);
  const [expandedObjs, setExpandedObjs] = useState({});
  if (!node) return null;
  const children      = nodes.filter(n=>n.parentId===nodeId);
  const isCollapsed   = collapsed[nodeId];
  const nodeObjs      = objectives[nodeId] || [];
  const totalKPIs     = nodeObjs.reduce((s,o)=>s+o.kpis.length,0);
  const sharedCount   = nodeObjs.reduce((s,o)=>s+o.kpis.filter(k=>k.shared&&(k.sharedWith||[]).length>0).length,0);
  const isHighlighted = highlightedNodeIds && highlightedNodeIds.has(nodeId);
  const LINE          = darkMode?'#296ec855':'#296ec877';
  const HIGHLIGHT_COLOR = '#f0a500';

  const toggleObjExpand = (e, objId) => {
    e.stopPropagation();
    setExpandedObjs(p=>({...p,[objId]:!p[objId]}));
  };

  const handleSelectShared = (e, id, type) => {
    e.stopPropagation();
    onSelectShared && onSelectShared(selectedSharedId===id ? null : { id, type, nodeId });
  };

  const cardWidth = drillMode==='hierarchy' ? 200 : 270;

  const cardStyle = {
    width:cardWidth, background:C.card,
    border: isHighlighted ? `2px solid ${HIGHLIGHT_COLOR}` : `1px solid ${C.border}`,
    borderTop: isHighlighted ? `3px solid ${HIGHLIGHT_COLOR}` : `3px solid ${C.blue}`,
    borderRadius:6, padding:'10px 12px',
    cursor:children.length>0?'pointer':'default',
    boxShadow: isHighlighted
      ? `0 0 18px ${HIGHLIGHT_COLOR}55, 0 4px 20px rgba(0,0,0,0.5)`
      : darkMode?'0 4px 20px rgba(0,0,0,0.5)':'0 2px 10px rgba(0,0,0,0.12)',
    userSelect:'none', transition:'all 0.2s',
  };

  return (
    <div style={{ display:'flex',flexDirection:'column',alignItems:'center' }}>
      {/* ── Node card ── */}
      <div onClick={()=>children.length>0&&onToggle(nodeId)} style={cardStyle}>
        {/* Header row */}
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:5 }}>
          <div style={{ flex:1,minWidth:0 }}>
            {isHighlighted&&<div style={{ fontSize:8,color:HIGHLIGHT_COLOR,letterSpacing:1,marginBottom:2,textTransform:'uppercase' }}>🤝 Comparte este ítem</div>}
            <div style={{ fontSize:10,color:isHighlighted?HIGHLIGHT_COLOR:C.textDim,marginBottom:1,letterSpacing:0.3 }}>{node.role}</div>
            {node.label&&<div style={{ fontSize:10,color:C.textMid,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{node.label}</div>}
          </div>
          {children.length>0&&<span style={{ fontSize:9,color:C.textDim,marginLeft:6,flexShrink:0,marginTop:2 }}>{isCollapsed?'▼':'▲'}</span>}
        </div>

        {/* ─── Hierarchy mode: summary badges ─── */}
        {drillMode==='hierarchy'&&(
          <div style={{ display:'flex',gap:5,flexWrap:'wrap',marginTop:3 }}>
            <span style={{ fontSize:9,padding:'1px 6px',background:C.blueDim,color:C.blueLight,borderRadius:8 }}>{nodeObjs.length} obj</span>
            <span style={{ fontSize:9,padding:'1px 6px',background:'rgba(46,168,126,0.12)',color:C.green,borderRadius:8 }}>{totalKPIs} KPIs</span>
            {sharedCount>0&&<span style={{ fontSize:9,padding:'1px 6px',background:`${C.amber}18`,color:C.amber,borderRadius:8 }}>🤝 {sharedCount} comp.</span>}
          </div>
        )}

        {/* ─── Objectives mode: full objective list with weights ─── */}
        {drillMode==='objectives'&&(
          <div style={{ marginTop:4,display:'flex',flexDirection:'column',gap:3 }} onClick={e=>e.stopPropagation()}>
            {perspectives.map(p=>{
              const objs=nodeObjs.filter(o=>o.perspective===p.id);
              if(objs.length===0) return null;
              return (
                <div key={p.id}>
                  {/* Perspective label */}
                  <div style={{ fontSize:8,color:p.accent,letterSpacing:1,textTransform:'uppercase',marginBottom:2,marginTop:2,opacity:0.8 }}>{p.short}</div>
                  {objs.map(obj=>{
                    const w         = objWeights[obj.id]||0;
                    const hasShared = obj.kpis.some(k=>k.shared&&(k.sharedWith||[]).length>0);
                    const isExpObj  = expandedObjs[obj.id];
                    const isSelObj  = selectedSharedId===obj.id;
                    return (
                      <div key={obj.id} style={{ marginBottom:2 }}>
                        {/* Objective row */}
                        <div
                          onClick={e=>{ if(hasShared) handleSelectShared(e,obj.id,'objective'); else toggleObjExpand(e,obj.id); }}
                          style={{
                            padding:'3px 5px',background: isSelObj?`${HIGHLIGHT_COLOR}22`:`${p.accent}15`,
                            borderRadius:3,borderLeft:`2px solid ${isSelObj?HIGHLIGHT_COLOR:p.accent}`,
                            cursor:'pointer',border: isSelObj?`1px solid ${HIGHLIGHT_COLOR}55`:'1px solid transparent',
                          }}>
                          <div style={{ display:'flex',alignItems:'center',gap:4 }}>
                            <span style={{ fontSize:9,color:isSelObj?HIGHLIGHT_COLOR:p.accent,flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:165 }}>
                              {obj.title}
                            </span>
                            {hasShared&&<span style={{ fontSize:8,color:HIGHLIGHT_COLOR,flexShrink:0 }}>🤝</span>}
                            <span style={{ fontSize:8,color:isSelObj?HIGHLIGHT_COLOR:p.accent,fontWeight:700,flexShrink:0 }}>{w}%</span>
                            <span onClick={e=>toggleObjExpand(e,obj.id)} style={{ fontSize:8,color:C.textDim,flexShrink:0,cursor:'pointer' }}>{isExpObj?'▲':'▼'}</span>
                          </div>
                          {/* mini weight bar */}
                          <div style={{ display:'flex',alignItems:'center',gap:4,marginTop:2 }}>
                            <MiniWeightBar value={w} color={isSelObj?HIGHLIGHT_COLOR:p.accent}/>
                          </div>
                        </div>

                        {/* Expanded KPI list */}
                        {isExpObj&&(
                          <div style={{ paddingLeft:6,borderLeft:`1px dashed ${p.accent}44`,marginLeft:4,marginTop:1 }}>
                            {obj.kpis.map(kpi=>{
                              const kw       = kpiWeights[kpi.id]||0;
                              const isShared = kpi.shared&&(kpi.sharedWith||[]).length>0;
                              const isSelKPI = selectedSharedId===kpi.id;
                              return (
                                <div key={kpi.id}
                                  onClick={e=>{ if(isShared) handleSelectShared(e,kpi.id,'kpi'); }}
                                  style={{
                                    display:'flex',alignItems:'center',gap:3,
                                    padding:'2px 5px',marginBottom:1,borderRadius:2,
                                    cursor:isShared?'pointer':'default',
                                    background: isSelKPI?`${HIGHLIGHT_COLOR}22`:'transparent',
                                    border: isSelKPI?`1px solid ${HIGHLIGHT_COLOR}55`:'1px solid transparent',
                                  }}>
                                  <div style={{ flex:1,minWidth:0 }}>
                                    <div style={{ display:'flex',alignItems:'center',gap:3 }}>
                                      <span style={{ fontSize:8,color:kpi.type==='auto'?'#2196c4':'#7c5cbf' }}>{kpi.type==='auto'?'⚡':'✏'}</span>
                                      <span style={{ fontSize:8,color:isSelKPI?HIGHLIGHT_COLOR:C.textMid,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:148 }}>{kpi.title}</span>
                                      {isShared&&<span style={{ fontSize:7,color:HIGHLIGHT_COLOR,flexShrink:0 }}>🤝</span>}
                                      <span style={{ fontSize:8,color:isSelKPI?HIGHLIGHT_COLOR:C.textDim,fontWeight:700,flexShrink:0,marginLeft:'auto' }}>{kw}%</span>
                                    </div>
                                    <div style={{ display:'flex',alignItems:'center',gap:4,marginTop:1 }}>
                                      <MiniWeightBar value={kw} color={isSelKPI?HIGHLIGHT_COLOR:p.accent}/>
                                      <span style={{ fontSize:7,color:C.textDim,whiteSpace:'nowrap',flexShrink:0 }}>{kpi.target}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                            {obj.kpis.length===0&&<div style={{ fontSize:8,color:C.textDim,padding:'2px 5px',fontStyle:'italic' }}>Sin KPIs</div>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
            {nodeObjs.length===0&&<span style={{ fontSize:9,color:C.textDim,fontStyle:'italic' }}>Sin objetivos</span>}
          </div>
        )}
      </div>

      {/* ── Children ── */}
      {!isCollapsed&&children.length>0&&(
        <div style={{ display:'flex',flexDirection:'column',alignItems:'center' }}>
          <div style={{ width:2,height:22,background:LINE }}/>
          <div style={{ display:'flex',gap:20,position:'relative',alignItems:'flex-start' }}>
            {children.length>1&&(
              <div style={{ position:'absolute',top:0,left:cardWidth/2,right:cardWidth/2,height:2,background:LINE }}/>
            )}
            {children.map(child=>(
              <div key={child.id} style={{ display:'flex',flexDirection:'column',alignItems:'center' }}>
                <div style={{ width:2,height:22,background:LINE }}/>
                <OrgNode nodeId={child.id} nodes={nodes} objectives={objectives} perspectives={perspectives}
                  collapsed={collapsed} onToggle={onToggle}
                  objWeights={objWeights} kpiWeights={kpiWeights}
                  C={C} darkMode={darkMode} drillMode={drillMode}
                  selectedSharedId={selectedSharedId} onSelectShared={onSelectShared} highlightedNodeIds={highlightedNodeIds}/>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ORG CHART VIEW ───────────────────────────────────────────────────────────
function OrgChartView({ nodes, objectives, objWeights, kpiWeights, C, darkMode, onClose }) {
  const [drillMode, setDrillMode] = useState('objectives'); // default to objectives for richness
  const [collapsed, setCollapsed] = useState(()=>{
    const s={};
    nodes.forEach(n=>{ s[n.id]=true; });
    s['bod']=false;
    s['ceo']=false;
    return s;
  });
  const [selectedSharedId, setSelectedSharedId] = useState(null); // kpiId or objId

  const toggle = id => setCollapsed(p=>({...p,[id]:!p[id]}));

  // ── Build shared-item index: id → Set<nodeId> ──────────────────────────────
  // For KPIs: the KPI's owner node + all sharedWith nodes
  // For objectives: nodes that have objectives with the same linkedParentId (cascade siblings)
  const sharedKpiIndex  = {};  // kpiId  → Set<nodeId>
  const sharedObjIndex  = {};  // objId  → Set<nodeId>  (by linkedParentId grouping)
  const linkedParentGroups = {}; // linkedParentId → [{ nodeId, objId }]

  nodes.forEach(n => {
    (objectives[n.id]||[]).forEach(obj => {
      // KPI sharing
      obj.kpis.forEach(kpi => {
        if (kpi.shared && (kpi.sharedWith||[]).length > 0) {
          if (!sharedKpiIndex[kpi.id]) sharedKpiIndex[kpi.id] = new Set();
          sharedKpiIndex[kpi.id].add(n.id);
          (kpi.sharedWith||[]).forEach(toId => sharedKpiIndex[kpi.id].add(toId));
        }
      });
      // Objective cascade sibling grouping
      if (obj.linkedParentId) {
        if (!linkedParentGroups[obj.linkedParentId]) linkedParentGroups[obj.linkedParentId] = [];
        linkedParentGroups[obj.linkedParentId].push({ nodeId:n.id, objId:obj.id });
      }
    });
  });
  Object.values(linkedParentGroups).forEach(group => {
    if (group.length > 1) {
      const nodeSet = new Set(group.map(g=>g.nodeId));
      group.forEach(({ objId }) => { sharedObjIndex[objId] = nodeSet; });
    }
  });

  // Compute which nodes are highlighted based on selection
  const highlightedNodeIds = (() => {
    if (!selectedSharedId) return null;
    if (sharedKpiIndex[selectedSharedId]) return sharedKpiIndex[selectedSharedId];
    if (sharedObjIndex[selectedSharedId]) return sharedObjIndex[selectedSharedId];
    return null;
  })();

  const handleSelectShared = sel => {
    if (!sel) { setSelectedSharedId(null); return; }
    setSelectedSharedId(sel.id);
  };

  // Collect all shared KPIs for footer summary
  const allShared = [];
  nodes.forEach(n=>{
    (objectives[n.id]||[]).forEach(obj=>{
      obj.kpis.forEach(kpi=>{
        if(kpi.shared&&(kpi.sharedWith||[]).length>0){
          (kpi.sharedWith||[]).forEach(toId=>{
            allShared.push({ kpiTitle:kpi.title, fromNodeId:n.id, toNodeId:toId, kpiId:kpi.id });
          });
        }
      });
    });
  });

  // Highlight info for status bar
  const highlightInfo = (() => {
    if (!selectedSharedId || !highlightedNodeIds) return null;
    const nodeNames = [...highlightedNodeIds].map(id=>nodes.find(n=>n.id===id)?.role||id).join(' · ');
    return { count: highlightedNodeIds.size, nodeNames };
  })();

  const rootNodes = nodes.filter(n=>!n.parentId);

  return (
    <div style={{ position:'fixed',inset:0,background:C.bg,zIndex:200,display:'flex',flexDirection:'column',fontFamily:'"Helvetica Neue",Arial,sans-serif',color:C.text }}>
      {/* ── Header ── */}
      <div style={{ height:50,borderBottom:`1px solid ${C.border}`,display:'flex',alignItems:'center',padding:'0 20px',gap:14,background:C.sidebar,flexShrink:0 }}>
        <div style={{ width:28,height:28,borderRadius:6,background:C.blue,display:'flex',alignItems:'center',justifyContent:'center' }}>
          <span style={{ color:'#fff',fontSize:11,fontWeight:800 }}>BSC</span>
        </div>
        <span style={{ fontSize:13,fontWeight:600,color:C.text }}>Diagrama Organizacional BSC — 2024</span>

        <div style={{ display:'flex',gap:3,padding:'3px',background:darkMode?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.06)',borderRadius:5,marginLeft:8 }}>
          {[['hierarchy','🏛 Resumen'],['objectives','🎯 Objetivos + KPIs']].map(([m,label])=>(
            <button key={m} onClick={()=>{setDrillMode(m);setSelectedSharedId(null);}}
              style={{ padding:'4px 13px',background:drillMode===m?C.blue:'transparent',color:drillMode===m?'#fff':C.textMid,border:'none',borderRadius:3,cursor:'pointer',fontSize:11,fontWeight:600,transition:'background 0.15s' }}>
              {label}
            </button>
          ))}
        </div>

        <button onClick={()=>setCollapsed(p=>{ const s={};nodes.forEach(n=>{s[n.id]=true;});s['bod']=false;return s; })} style={{ padding:'4px 11px',background:'transparent',border:`1px solid ${C.border}`,color:C.textMid,borderRadius:3,cursor:'pointer',fontSize:11 }}>Colapsar</button>
        <button onClick={()=>setCollapsed(()=>{ const s={};nodes.forEach(n=>{s[n.id]=false;});return s; })} style={{ padding:'4px 11px',background:'transparent',border:`1px solid ${C.border}`,color:C.textMid,borderRadius:3,cursor:'pointer',fontSize:11 }}>Expandir todo</button>

        <div style={{ marginLeft:'auto',display:'flex',gap:10,alignItems:'center' }}>
          {allShared.length>0&&(
            <span style={{ fontSize:11,color:C.amber,background:`${C.amber}15`,padding:'3px 10px',borderRadius:10,border:`1px solid ${C.amber}30` }}>
              🤝 {allShared.length} KPI{allShared.length!==1?'s':''} compartido{allShared.length!==1?'s':''}
            </span>
          )}
          <button onClick={onClose} style={{ padding:'5px 14px',background:'transparent',border:`1px solid ${C.border}`,color:C.textMid,borderRadius:3,cursor:'pointer',fontSize:11 }}>✕ Cerrar</button>
        </div>
      </div>

      {/* ── Contextual instruction bar ── */}
      {drillMode==='objectives'&&(
        <div style={{ padding:'7px 20px',background:darkMode?'rgba(255,255,255,0.02)':'rgba(0,0,0,0.02)',borderBottom:`1px solid ${C.border}`,display:'flex',gap:16,alignItems:'center',flexWrap:'wrap' }}>
          {!selectedSharedId ? (
            <>
              <span style={{ fontSize:10,color:C.textDim }}>
                Haz clic en <span style={{ color:'#f0a500' }}>🤝</span> en cualquier objetivo o KPI para resaltar quién lo comparte.
                Haz clic en <span style={{ color:C.textDim }}>▼</span> para expandir KPIs con sus pesos.
              </span>
              {PERSPECTIVES.map(p=>(
                <span key={p.id} style={{ display:'flex',alignItems:'center',gap:5,fontSize:10,color:p.accent }}>
                  <div style={{ width:8,height:8,borderRadius:2,background:`${p.accent}30`,borderLeft:`2px solid ${p.accent}` }}/>{p.short}
                </span>
              ))}
            </>
          ) : (
            <div style={{ display:'flex',alignItems:'center',gap:10,width:'100%' }}>
              <span style={{ fontSize:10,color:'#f0a500',fontWeight:600 }}>
                🤝 Resaltando {highlightInfo?.count} ejecutivos que comparten este ítem:
              </span>
              <span style={{ fontSize:10,color:C.text }}>{highlightInfo?.nodeNames}</span>
              <button onClick={()=>setSelectedSharedId(null)}
                style={{ marginLeft:'auto',padding:'2px 10px',background:'transparent',border:`1px solid ${C.border}`,color:C.textMid,borderRadius:3,cursor:'pointer',fontSize:10 }}>
                ✕ Limpiar selección
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Chart canvas ── */}
      <div style={{ flex:1,overflow:'auto',padding:'40px 60px',display:'flex',justifyContent:'center',alignItems:'flex-start' }}
        onClick={()=>setSelectedSharedId(null)}>
        <div style={{ display:'flex',gap:32,alignItems:'flex-start' }}>
          {rootNodes.map(root=>(
            <OrgNode key={root.id} nodeId={root.id} nodes={nodes} objectives={objectives} perspectives={PERSPECTIVES}
              collapsed={collapsed} onToggle={toggle}
              objWeights={objWeights} kpiWeights={kpiWeights}
              C={C} darkMode={darkMode} drillMode={drillMode}
              selectedSharedId={selectedSharedId} onSelectShared={handleSelectShared}
              highlightedNodeIds={highlightedNodeIds}/>
          ))}
        </div>
      </div>

      {/* ── Shared KPI footer ── */}
      {allShared.length>0&&(
        <div style={{ borderTop:`1px solid ${C.border}`,padding:'7px 20px',background:C.sidebar,display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',flexShrink:0 }}>
          <span style={{ fontSize:9,color:C.textDim,letterSpacing:1,textTransform:'uppercase',flexShrink:0 }}>KPIs compartidos:</span>
          {allShared.map((s,i)=>{
            const fromNode=nodes.find(n=>n.id===s.fromNodeId);
            const toNode=nodes.find(n=>n.id===s.toNodeId);
            const isActive=selectedSharedId===s.kpiId;
            return (
              <span key={i} onClick={e=>{e.stopPropagation();setSelectedSharedId(isActive?null:s.kpiId);}}
                style={{ fontSize:9,color:isActive?'#f0a500':C.amber,background:isActive?'#f0a50022':`${C.amber}10`,
                  padding:'2px 8px',borderRadius:10,border:`1px solid ${isActive?'#f0a500':C.amber}44`,
                  cursor:'pointer',transition:'all 0.15s' }}>
                🤝 {s.kpiTitle} · <span style={{ opacity:0.7 }}>{fromNode?.role} ↔ {toNode?.role}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── FLOATING KPI CATALOG PANEL ───────────────────────────────────────────────
const FREQ_LABEL = { monthly:'Mensual', quarterly:'Trimestral', 'semi-annual':'Semestral', annual:'Anual' };
const PERSP_ACCENT = { financiera:'#296ec8', clientes:'#2ea87e', procesos:'#7c5cbf', aprendizaje:'#2196c4' };
const PERSP_SHORT  = { financiera:'FIN', clientes:'CLI', procesos:'PRO', aprendizaje:'APR' };

function KpiCatalogPanel({ C, darkMode, onClose, onDragStartCatalog }) {
  const [pos, setPos]           = useState({ x: window.innerWidth - 360, y: 80 });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset]     = useState({ x:0, y:0 });
  const [search, setSearch]     = useState('');
  const [filterPersp, setFilterPersp] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const panelRef = useRef(null);

  // ── Panel drag (move panel around) ─────────────────────────────────────────
  const onHeaderMouseDown = e => {
    if (e.target.closest('button,input')) return;
    setDragging(true);
    setOffset({ x: e.clientX - pos.x, y: e.clientY - pos.y });
    e.preventDefault();
  };
  const onMouseMove = useCallback(e => {
    if (!dragging) return;
    setPos({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  }, [dragging, offset]);
  const onMouseUp = useCallback(() => setDragging(false), []);

  // attach/detach window listeners
  React.useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    } else {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [dragging, onMouseMove, onMouseUp]);

  // ── Filter ──────────────────────────────────────────────────────────────────
  const visible = KPI_CATALOG.filter(k => {
    const matchP = filterPersp==='all' || k.perspective===filterPersp;
    const q = search.toLowerCase();
    const matchS = !q || k.title.toLowerCase().includes(q) || k.code.toLowerCase().includes(q) ||
                   k.tags.some(t=>t.includes(q)) || k.description.toLowerCase().includes(q);
    return matchP && matchS;
  });

  const typeColor = t => t==='auto' ? '#2196c4' : '#7c5cbf';

  return (
    <div ref={panelRef} style={{
      position:'fixed', left:pos.x, top:pos.y, width:330, zIndex:500,
      background:C.card, border:`1px solid ${C.borderBlue}`,
      borderRadius:8, boxShadow: darkMode
        ? '0 8px 40px rgba(0,0,0,0.7), 0 0 0 1px rgba(41,110,200,0.2)'
        : '0 8px 40px rgba(0,0,0,0.18), 0 0 0 1px rgba(41,110,200,0.15)',
      display:'flex', flexDirection:'column', maxHeight:'75vh',
      fontFamily:'"Helvetica Neue",Arial,sans-serif',
      userSelect: dragging ? 'none' : 'auto',
    }}>
      {/* ── Header (drag handle) ── */}
      <div onMouseDown={onHeaderMouseDown} style={{
        padding:'10px 14px', background:C.blue, borderRadius:'8px 8px 0 0',
        cursor:'grab', display:'flex', alignItems:'center', gap:8, flexShrink:0,
      }}>
        <span style={{ fontSize:14 }}>📋</span>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:12, fontWeight:700, color:'#fff', letterSpacing:0.3 }}>Catálogo de KPIs</div>
          <div style={{ fontSize:9, color:'rgba(255,255,255,0.65)', marginTop:1 }}>
            {KPI_CATALOG.length} KPIs predefinidos · arrastra a un objetivo
          </div>
        </div>
        <button onClick={onClose} style={{ background:'rgba(255,255,255,0.15)', border:'none', color:'#fff',
          width:22, height:22, borderRadius:'50%', cursor:'pointer', fontSize:12, display:'flex',
          alignItems:'center', justifyContent:'center', flexShrink:0 }}>✕</button>
      </div>

      {/* ── Search + filter ── */}
      <div style={{ padding:'10px 12px', borderBottom:`1px solid ${C.border}`, flexShrink:0 }}>
        <input
          placeholder="Buscar KPI, código, etiqueta…"
          value={search} onChange={e=>setSearch(e.target.value)}
          style={{ width:'100%', background:C.inputBg, border:`1px solid ${C.border}`,
            borderRadius:4, padding:'5px 9px', color:C.text, fontSize:11,
            outline:'none', fontFamily:'inherit', boxSizing:'border-box' }}/>
        <div style={{ display:'flex', gap:4, marginTop:7, flexWrap:'wrap' }}>
          {['all','financiera','clientes','procesos','aprendizaje'].map(p=>{
            const label = p==='all' ? 'Todos' : PERSP_SHORT[p];
            const acc   = p==='all' ? C.blue : PERSP_ACCENT[p];
            const active = filterPersp===p;
            return (
              <button key={p} onClick={()=>setFilterPersp(p)} style={{
                padding:'2px 9px', fontSize:9, fontWeight:600, borderRadius:10,
                border:`1px solid ${active ? acc : C.border}`,
                background: active ? `${acc}22` : 'transparent',
                color: active ? acc : C.textDim, cursor:'pointer', letterSpacing:0.3,
              }}>{label}</button>
            );
          })}
        </div>
      </div>

      {/* ── KPI list ── */}
      <div style={{ flex:1, overflowY:'auto', padding:'6px 8px' }}>
        {visible.length===0&&(
          <div style={{ textAlign:'center', color:C.textDim, fontSize:11, padding:'24px 0', fontStyle:'italic' }}>
            Sin resultados para "{search}"
          </div>
        )}
        {visible.map(kpi => {
          const acc   = PERSP_ACCENT[kpi.perspective];
          const isExp = expanded===kpi.id;
          return (
            <div key={kpi.id}
              draggable
              onDragStart={e => {
                e.dataTransfer.effectAllowed = 'copy';
                e.dataTransfer.setData('catalog_kpi_id', kpi.id);
                onDragStartCatalog && onDragStartCatalog(kpi.id);
              }}
              onDragEnd={() => onDragStartCatalog && onDragStartCatalog(null)}
              style={{
                marginBottom:5, borderRadius:5, border:`1px solid ${C.border}`,
                background:C.panel, cursor:'grab', overflow:'hidden',
                transition:'border-color 0.15s, box-shadow 0.15s',
                boxShadow:'none',
              }}
              onMouseEnter={e=>e.currentTarget.style.borderColor=acc}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>

              {/* KPI card header row */}
              <div style={{ padding:'7px 10px', display:'flex', alignItems:'flex-start', gap:7 }}>
                {/* Perspective stripe */}
                <div style={{ width:3, borderRadius:2, background:acc, alignSelf:'stretch', flexShrink:0 }}/>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:2 }}>
                    <span style={{ fontSize:8, fontWeight:700, color:acc, letterSpacing:0.5 }}>{kpi.code}</span>
                    <span style={{ fontSize:8, padding:'1px 5px', borderRadius:6,
                      background:typeColor(kpi.type)+'18', color:typeColor(kpi.type) }}>
                      {kpi.type==='auto'?'⚡ API':'✏ Encuesta'}
                    </span>
                    <span style={{ fontSize:8, color:C.textDim, marginLeft:'auto' }}>{FREQ_LABEL[kpi.frequency]||kpi.frequency}</span>
                  </div>
                  <div style={{ fontSize:11, fontWeight:600, color:C.text, lineHeight:1.3 }}>{kpi.title}</div>
                  <div style={{ fontSize:9, color:C.textDim, marginTop:2, lineHeight:1.3,
                    overflow:'hidden', display:isExp?'block':'-webkit-box',
                    WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
                    {kpi.description}
                  </div>
                </div>
                <button onClick={()=>setExpanded(isExp?null:kpi.id)} style={{
                  background:'transparent', border:'none', color:C.textDim, cursor:'pointer',
                  fontSize:10, padding:'0 2px', flexShrink:0, marginTop:2 }}>
                  {isExp?'▲':'▼'}
                </button>
              </div>

              {/* Expanded detail */}
              {isExp&&(
                <div style={{ padding:'0 10px 9px 20px', borderTop:`1px solid ${C.border}` }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'4px 12px', marginTop:7 }}>
                    {[
                      ['Unidad', kpi.unit],
                      ['Fuente', kpi.source],
                      ['API', kpi.apiEndpoint],
                      ['Fórmula', kpi.formula],
                    ].map(([label,val])=>(
                      <div key={label} style={{ gridColumn: label==='Fórmula'||label==='API'?'1 / -1':undefined }}>
                        <div style={{ fontSize:8, color:C.textDim, letterSpacing:0.5, textTransform:'uppercase' }}>{label}</div>
                        <div style={{ fontSize:9, color:C.textMid, marginTop:1, wordBreak:'break-all' }}>{val}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginTop:6 }}>
                    {kpi.tags.map(t=>(
                      <span key={t} style={{ fontSize:8, padding:'1px 6px', borderRadius:8,
                        background:`${acc}15`, color:acc, border:`1px solid ${acc}33` }}>#{t}</span>
                    ))}
                  </div>
                  <div style={{ marginTop:8, padding:'4px 8px', background:`${acc}10`, borderRadius:3,
                    fontSize:9, color:acc, textAlign:'center', border:`1px dashed ${acc}50` }}>
                    ⬆ Arrastra esta tarjeta a un objetivo del BSC
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Footer ── */}
      <div style={{ padding:'6px 12px', borderTop:`1px solid ${C.border}`, flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ fontSize:9, color:C.textDim }}>{visible.length} de {KPI_CATALOG.length} KPIs</span>
        <span style={{ fontSize:9, color:C.textDim, fontStyle:'italic' }}>⠿ arrastra el panel para moverlo</span>
      </div>
    </div>
  );
}

// ─── SHARED KPI SELECTOR ──────────────────────────────────────────────────────
function SharedSelector({ nodes, currentNodeId, value, onChange, C, S }) {
  const hierarchical = getNodesHierarchical(nodes).filter(n=>n.id!==currentNodeId);
  return (
    <div style={{ marginTop:6,padding:'8px 10px',background:C.bg,borderRadius:3,border:`1px solid ${C.amber}44` }}>
      <div style={{ fontSize:10,color:C.amber,marginBottom:6,fontWeight:600 }}>🤝 Compartido con:</div>
      {hierarchical.map(n=>(
        <label key={n.id} style={{ display:'flex',alignItems:'center',gap:7,fontSize:11,color:C.textMid,cursor:'pointer',padding:'2px 0',paddingLeft:n.depth*12 }}>
          <input type="checkbox"
            checked={(value||[]).includes(n.id)}
            onChange={e=>onChange(e.target.checked?[...(value||[]),n.id]:(value||[]).filter(id=>id!==n.id))}
            style={{ accentColor:C.amber }}
          />
          <span style={{ fontWeight:500,color:C.text }}>{n.role}</span>
          {n.label&&<span style={{ color:C.textDim }}>· {n.label}</span>}
        </label>
      ))}
      {hierarchical.length===0&&<div style={{ fontSize:10,color:C.textDim,fontStyle:'italic' }}>Sin otros nodos en la organización.</div>}
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function BSC() {
  const [darkMode, setDarkMode]         = useState(true);
  const C = darkMode ? DARK : LIGHT;

  const S = {
    input:  { width:'100%',background:C.inputBg,border:`1px solid ${C.border}`,borderRadius:3,padding:'5px 8px',color:C.text,fontSize:12,boxSizing:'border-box',outline:'none',fontFamily:'inherit' },
    btn:    { padding:'5px 14px',background:C.blue,border:'none',color:'#fff',borderRadius:3,cursor:'pointer',fontSize:11,fontWeight:600 },
    ghost:  { padding:'5px 14px',background:'transparent',border:`1px solid ${C.border}`,color:C.textMid,borderRadius:3,cursor:'pointer',fontSize:11 },
  };

  // ── Core state ──────────────────────────────────────────────────────────────
  const [nodes, setNodes]               = useState(INIT_NODES);
  const [objectives, setObjectives]     = useState(INIT_OBJECTIVES);
  const [selected, setSelected]         = useState('ceo');
  const [perspWeights, setPerspWeights] = useState({ financiera:37.5,clientes:15,procesos:17.5,aprendizaje:30 });
  const [objWeights, setObjWeights]     = useState(INIT_OBJ_WEIGHTS);
  const [kpiWeights, setKpiWeights]     = useState(INIT_KPI_WEIGHTS);

  // ── Add forms ───────────────────────────────────────────────────────────────
  const [addingObj, setAddingObj]       = useState(null);
  const [objForm, setObjForm]           = useState({ title:'', desc:'' });
  const [addingKPI, setAddingKPI]       = useState(null);
  const [kpiForm, setKpiForm]           = useState({ title:'', target:'', type:'survey', shared:false, sharedWith:[] });
  const [expandedObj, setExpandedObj]   = useState(null);
  const [addingNode, setAddingNode]     = useState(false);
  const [nodeForm, setNodeForm]         = useState({ role:'', label:'' });

  // ── Edit state (Feature 1) ───────────────────────────────────────────────────
  const [editingObj, setEditingObj]     = useState(null); // objId
  const [editObjForm, setEditObjForm]   = useState({ title:'', desc:'' });
  const [editingKPI, setEditingKPI]     = useState(null); // kpiId
  const [editKPICtx, setEditKPICtx]    = useState(null); // { objId }
  const [editKPIForm, setEditKPIForm]   = useState({ title:'', target:'', type:'survey', shared:false, sharedWith:[] });

  // ── Drag & drop state (Feature 3) ────────────────────────────────────────────
  const [draggingObjId, setDraggingObjId]   = useState(null);
  const [dragOverObjId, setDragOverObjId]   = useState(null);

  // ── KPI Catalog state (Feature 4) ────────────────────────────────────────────
  const [showCatalog, setShowCatalog]         = useState(false);
  const [draggingCatalogId, setDraggingCatalogId] = useState(null);  // catalog kpi id being dragged
  const [catalogDrop, setCatalogDrop]         = useState(null);       // { objId, kpi } pending confirmation
  const [pendingShared, setPendingShared]     = useState(false);
  const [pendingSharedWith, setPendingSharedWith] = useState([]);

  // ── Mode ─────────────────────────────────────────────────────────────────────
  const [mode, setMode]                 = useState('build'); // 'build' | 'evaluate' | 'orgchart'

  // ── Evaluate state ───────────────────────────────────────────────────────────
  const [evalRole, setEvalRole]         = useState('maker');
  const [evalStep, setEvalStep]         = useState(0);
  const [evalData, setEvalData]         = useState({});
  const [checkerNotes, setCheckerNotes] = useState({});

  // ── Derived ──────────────────────────────────────────────────────────────────
  const selNode    = nodes.find(n=>n.id===selected);
  const parentNode = nodes.find(n=>n.id===selNode?.parentId);
  const allObjs    = objectives[selected] || [];
  const allKPIs    = allObjs.flatMap(o=>o.kpis.map(k=>({...k,objId:o.id})));

  const getObjs       = (nId,pId) => (objectives[nId]||[]).filter(o=>o.perspective===pId);
  const getParentObjs = (nId,pId) => {
    const par = nodes.find(n=>n.id===nodes.find(x=>x.id===nId)?.parentId);
    return par ? (objectives[par.id]||[]).filter(o=>o.perspective===pId) : [];
  };
  const perspWeightTotal  = Object.values(perspWeights).reduce((a,b)=>a+b,0);
  const objWeightTotal    = pId => getObjs(selected,pId).reduce((s,o)=>s+(objWeights[o.id]||0),0);
  const kpiWeightTotal    = objId => (allObjs.find(o=>o.id===objId)?.kpis||[]).reduce((s,k)=>s+(kpiWeights[k.id]||0),0);

  // ── CRUD ─────────────────────────────────────────────────────────────────────
  const saveObj = (perspId, linkedId) => {
    if (!objForm.title.trim()) return;
    const obj = { id:`obj_${Date.now()}`,perspective:perspId,title:objForm.title,desc:objForm.desc,linkedParentId:linkedId||null,kpis:[] };
    setObjectives(prev=>({...prev,[selected]:[...(prev[selected]||[]),obj]}));
    setObjWeights(prev=>({...prev,[obj.id]:0}));
    setObjForm({title:'',desc:''}); setAddingObj(null);
  };
  const saveKPI = objId => {
    if (!kpiForm.title.trim()) return;
    const kpi = { id:`k_${Date.now()}`,title:kpiForm.title,target:kpiForm.target,type:kpiForm.type,shared:kpiForm.shared,sharedWith:kpiForm.sharedWith||[] };
    setObjectives(prev=>({...prev,[selected]:(prev[selected]||[]).map(o=>o.id===objId?{...o,kpis:[...o.kpis,kpi]}:o)}));
    setKpiWeights(prev=>({...prev,[kpi.id]:0}));
    setKpiForm({title:'',target:'',type:'survey',shared:false,sharedWith:[]}); setAddingKPI(null);
  };

  // Commit a KPI dropped from the Catalog
  const commitCatalogDrop = () => {
    if (!catalogDrop) return;
    const { objId, catalogKpi } = catalogDrop;
    const kpi = {
      id: `k_${Date.now()}`,
      title:        catalogKpi.title,
      target:       '',                    // user will set during evaluation
      type:         catalogKpi.type,
      shared:       pendingShared,
      sharedWith:   pendingSharedWith,
      // catalog metadata — carried along for the API layer
      catalogId:    catalogKpi.id,
      code:         catalogKpi.code,
      unit:         catalogKpi.unit,
      frequency:    catalogKpi.frequency,
      source:       catalogKpi.source,
      apiEndpoint:  catalogKpi.apiEndpoint,
      formula:      catalogKpi.formula,
    };
    setObjectives(prev=>({...prev,[selected]:(prev[selected]||[]).map(o=>o.id===objId?{...o,kpis:[...o.kpis,kpi]}:o)}));
    setKpiWeights(prev=>({...prev,[kpi.id]:0}));
    setCatalogDrop(null); setPendingShared(false); setPendingSharedWith([]);
  };
  const saveNode = () => {
    if (!nodeForm.role.trim()) return;
    setNodes(prev=>[...prev,{id:`n_${Date.now()}`,role:nodeForm.role,label:nodeForm.label,parentId:selected}]);
    setNodeForm({role:'',label:''}); setAddingNode(false);
  };
  const deleteObj = objId => {
    setObjectives(prev=>({...prev,[selected]:(prev[selected]||[]).filter(o=>o.id!==objId)}));
    if (expandedObj===objId) setExpandedObj(null);
  };

  // ── Edit objective (Feature 1) ────────────────────────────────────────────────
  const startEditObj = (e, obj) => {
    e.preventDefault(); e.stopPropagation();
    setEditingObj(obj.id);
    setEditObjForm({ title:obj.title, desc:obj.desc||'' });
    setExpandedObj(null);
  };
  const saveEditObj = () => {
    if (!editObjForm.title.trim()) return;
    setObjectives(prev=>({...prev,[selected]:(prev[selected]||[]).map(o=>o.id===editingObj?{...o,title:editObjForm.title,desc:editObjForm.desc}:o)}));
    setEditingObj(null);
  };

  // ── Edit KPI (Feature 1) ──────────────────────────────────────────────────────
  const startEditKPI = (e, kpi, objId) => {
    e.preventDefault(); e.stopPropagation();
    setEditingKPI(kpi.id);
    setEditKPICtx({ objId });
    setEditKPIForm({ title:kpi.title,target:kpi.target,type:kpi.type,shared:kpi.shared||false,sharedWith:kpi.sharedWith||[] });
  };
  const saveEditKPI = () => {
    if (!editKPIForm.title.trim()) return;
    setObjectives(prev=>({...prev,[selected]:(prev[selected]||[]).map(o=>o.id===editKPICtx?.objId?{...o,kpis:o.kpis.map(k=>k.id===editingKPI?{...k,...editKPIForm}:k)}:o)}));
    setEditingKPI(null); setEditKPICtx(null);
  };

  // ── Drag reorder (Feature 3) ──────────────────────────────────────────────────
  const handleDragStart = (e, objId) => {
    e.dataTransfer.effectAllowed='move';
    e.dataTransfer.setData('obj_id', objId);
    setDraggingObjId(objId);
  };
  const handleDragOver = (e, objId) => {
    e.preventDefault();
    const isCatalog = draggingCatalogId !== null;
    e.dataTransfer.dropEffect = isCatalog ? 'copy' : 'move';
    if (!isCatalog && objId!==draggingObjId) setDragOverObjId(objId);
    if (isCatalog) setDragOverObjId(objId);
  };
  const handleDrop = (e, targetObjId, perspId) => {
    e.preventDefault();
    // ── Catalog KPI drop ──────────────────────────────────────────────────
    const catId = e.dataTransfer.getData('catalog_kpi_id');
    if (catId && targetObjId) {
      const catalogKpi = KPI_CATALOG.find(k=>k.id===catId);
      if (catalogKpi) {
        setCatalogDrop({ objId:targetObjId, catalogKpi });
        setPendingShared(false); setPendingSharedWith([]);
        setExpandedObj(targetObjId); // auto-expand so modal is visible
      }
      setDraggingCatalogId(null); setDragOverObjId(null); return;
    }
    // ── Objective reorder drop ─────────────────────────────────────────────
    if (!draggingObjId||draggingObjId===targetObjId) { setDraggingObjId(null);setDragOverObjId(null);return; }
    setObjectives(prev=>{
      const nodeObjs = [...(prev[selected]||[])];
      const fromIdx  = nodeObjs.findIndex(o=>o.id===draggingObjId);
      const toIdx    = nodeObjs.findIndex(o=>o.id===targetObjId);
      if (fromIdx===-1||toIdx===-1) return prev;
      if (nodeObjs[fromIdx].perspective!==perspId||nodeObjs[toIdx].perspective!==perspId) return prev;
      const [removed] = nodeObjs.splice(fromIdx,1);
      const newToIdx  = nodeObjs.findIndex(o=>o.id===targetObjId);
      nodeObjs.splice(newToIdx,0,removed);
      return {...prev,[selected]:nodeObjs};
    });
    setDraggingObjId(null); setDragOverObjId(null);
  };
  const handleDragEnd = () => { setDraggingObjId(null); setDragOverObjId(null); };

  // ── Evaluate helpers ──────────────────────────────────────────────────────────
  const submitKPI  = id => setEvalData(p=>({...p,[id]:{...p[id],status:'submitted'}}));
  const approveKPI = id => setEvalData(p=>({...p,[id]:{...p[id],status:'approved'}}));
  const rejectKPI  = id => setEvalData(p=>({...p,[id]:{...p[id],status:'rejected'}}));
  const statusColor = s => s==='approved'?C.green:s==='rejected'?C.red:s==='submitted'?C.amber:C.textDim;
  const statusLabel = s => s==='approved'?'Aprobado':s==='rejected'?'Rechazado':s==='submitted'?'En Revisión':'Pendiente';
  const doneCount    = allKPIs.filter(k=>evalData[k.id]?.status==='approved').length;
  const pendingCount = allKPIs.filter(k=>evalData[k.id]?.status==='submitted').length;

  // ── Sidebar + Header ──────────────────────────────────────────────────────────
  const renderTree = (parentId, depth=0) =>
    nodes.filter(n=>n.parentId===parentId).map(n=>(
      <div key={n.id}>
        <div onClick={()=>setSelected(n.id)} style={{ paddingLeft:12+depth*16,paddingRight:12,paddingTop:7,paddingBottom:7,cursor:'pointer',display:'flex',alignItems:'center',gap:8,borderLeft:selected===n.id?`2px solid ${C.blue}`:'2px solid transparent',background:selected===n.id?C.blueDim:'transparent',transition:'background 0.15s' }}>
          <span style={{color:C.textDim,fontSize:8}}>▶</span>
          <div>
            <div style={{fontSize:12,fontWeight:selected===n.id?600:400,color:selected===n.id?C.text:C.textMid}}>{n.role}</div>
            {n.label&&<div style={{fontSize:10,color:C.textDim}}>{n.label}</div>}
          </div>
        </div>
        {renderTree(n.id,depth+1)}
      </div>
    ));

  const Header = ({title, extra}) => (
    <div style={{ height:48,borderBottom:`1px solid ${C.border}`,display:'flex',alignItems:'center',padding:'0 20px',gap:16,background:C.sidebar,flexShrink:0,transition:'background 0.2s' }}>
      <div style={{display:'flex',alignItems:'center',gap:8}}>
        <div style={{width:28,height:28,borderRadius:6,background:C.blue,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <span style={{color:'#fff',fontSize:11,fontWeight:800,letterSpacing:0.5}}>BSC</span>
        </div>
        <div>
          <div style={{fontSize:10,color:C.textDim,letterSpacing:1}}>BANCO 2024</div>
          <div style={{fontSize:12,fontWeight:600,color:C.text}}>{title}</div>
        </div>
      </div>
      <div style={{marginLeft:'auto',display:'flex',gap:8,alignItems:'center'}}>
        {extra}
        <ThemeToggle dark={darkMode} onToggle={()=>setDarkMode(d=>!d)} C={C}/>
      </div>
    </div>
  );

  const Sidebar = () => (
    <div style={{ width:210,borderRight:`1px solid ${C.border}`,background:C.sidebar,overflow:'auto',flexShrink:0,transition:'background 0.2s' }}>
      <div style={{padding:'10px 12px 6px',fontSize:9,color:C.textDim,letterSpacing:2,textTransform:'uppercase'}}>Estructura Organizacional</div>
      {nodes.filter(n=>!n.parentId).map(n=>(
        <div key={n.id}>
          <div onClick={()=>setSelected(n.id)} style={{ padding:'9px 12px',cursor:'pointer',display:'flex',alignItems:'center',gap:8,borderLeft:selected===n.id?`2px solid ${C.blue}`:'2px solid transparent',background:selected===n.id?C.blueDim:'transparent',transition:'background 0.15s' }}>
            <div style={{width:6,height:6,borderRadius:'50%',background:selected===n.id?C.blue:C.textDim,flexShrink:0}}/>
            <div>
              <div style={{fontSize:12,fontWeight:selected===n.id?600:400,color:selected===n.id?C.text:C.textMid}}>{n.role}</div>
              {n.label&&<div style={{fontSize:10,color:C.textDim}}>{n.label}</div>}
            </div>
          </div>
          {renderTree(n.id,1)}
        </div>
      ))}
      {addingNode&&(
        <div style={{padding:10,borderTop:`1px solid ${C.border}`,marginTop:4}}>
          <div style={{fontSize:10,color:C.blue,marginBottom:5}}>Reporta a: {selNode?.role}</div>
          <input placeholder="Cargo / Rol" value={nodeForm.role} onChange={e=>setNodeForm(p=>({...p,role:e.target.value}))} style={S.input}/>
          <input placeholder="Descripción (opcional)" value={nodeForm.label} onChange={e=>setNodeForm(p=>({...p,label:e.target.value}))} style={{...S.input,marginTop:3}}/>
          <div style={{display:'flex',gap:4,marginTop:5}}>
            <button onClick={saveNode} style={S.btn}>Agregar</button>
            <button onClick={()=>setAddingNode(false)} style={S.ghost}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );

  // ── ORG CHART MODE ────────────────────────────────────────────────────────────
  if (mode==='orgchart') {
    return (
      <div style={{fontFamily:'"Helvetica Neue",Arial,sans-serif',background:C.bg,minHeight:'100vh',color:C.text}}>
        <OrgChartView nodes={nodes} objectives={objectives} objWeights={objWeights} kpiWeights={kpiWeights} C={C} darkMode={darkMode} onClose={()=>setMode('build')}/>
      </div>
    );
  }

  // ── EVALUATE MODE ─────────────────────────────────────────────────────────────
  if (mode==='evaluate') {
    const cp = PERSPECTIVES[evalStep];
    const evalObjs = cp ? getObjs(selected,cp.id) : [];
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100vh',background:C.bg,fontFamily:'"Helvetica Neue",Arial,sans-serif',color:C.text,overflow:'hidden',fontSize:13,transition:'background 0.2s'}}>
        <Header title={`Evaluación — ${selNode?.role}`} extra={<>
          <span style={{fontSize:11,color:C.textDim}}>{doneCount}/{allKPIs.length} aprobados · {pendingCount} en revisión</span>
          <button onClick={()=>setEvalRole(r=>r==='maker'?'checker':'maker')} style={S.ghost}>{evalRole==='maker'?'Ver como Checker':'Ver como Maker'}</button>
          <button onClick={()=>setMode('build')} style={S.ghost}>← Construir</button>
        </>}/>
        <div style={{display:'flex',flex:1,overflow:'hidden'}}>
          <div style={{width:200,borderRight:`1px solid ${C.border}`,background:C.sidebar,flexShrink:0,overflow:'auto'}}>
            <div style={{padding:'10px 12px 6px',fontSize:9,color:C.textDim,letterSpacing:2,textTransform:'uppercase'}}>Perspectivas</div>
            {PERSPECTIVES.map((p,i)=>{
              const pKPIs=getObjs(selected,p.id).flatMap(o=>o.kpis);
              const done=pKPIs.filter(k=>evalData[k.id]?.status==='approved').length;
              const sub=pKPIs.filter(k=>evalData[k.id]?.status==='submitted').length;
              const active=evalStep===i;
              const pct=pKPIs.length?Math.round(done/pKPIs.length*100):0;
              return (
                <div key={p.id} onClick={()=>setEvalStep(i)} style={{ padding:'10px 14px',cursor:'pointer',borderLeft:active?`3px solid ${p.accent}`:'3px solid transparent',background:active?C.blueDim:'transparent',marginBottom:1,transition:'background 0.15s' }}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <span style={{fontSize:12,fontWeight:active?600:400,color:active?C.text:C.textMid}}>{p.label}</span>
                    <span style={{fontSize:10,color:active?p.accent:C.textDim}}>{pct}%</span>
                  </div>
                  <div style={{marginTop:5,height:2,background:darkMode?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.08)',borderRadius:1}}>
                    <div style={{height:'100%',width:`${pct}%`,background:p.accent,borderRadius:1,transition:'width 0.3s'}}/>
                  </div>
                  {sub>0&&<div style={{fontSize:10,color:C.amber,marginTop:3}}>{sub} en revisión</div>}
                </div>
              );
            })}
            <div style={{margin:'12px',padding:'10px',background:C.panel,borderRadius:4,border:`1px solid ${C.border}`}}>
              <div style={{fontSize:9,color:C.textDim,marginBottom:6,textTransform:'uppercase',letterSpacing:1}}>Progreso General</div>
              <div style={{height:3,background:darkMode?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.08)',borderRadius:2,overflow:'hidden',marginBottom:6}}>
                <div style={{height:'100%',width:`${allKPIs.length?doneCount/allKPIs.length*100:0}%`,background:C.green,borderRadius:2,transition:'width 0.3s'}}/>
              </div>
              <div style={{fontSize:10,color:C.textDim}}>{doneCount} aprobados · {pendingCount} en revisión · {allKPIs.length-doneCount-pendingCount} abiertos</div>
            </div>
          </div>

          <div style={{flex:1,overflow:'auto',padding:'20px 24px'}}>
            {cp&&<>
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20,paddingBottom:14,borderBottom:`1px solid ${C.border}`}}>
                <div style={{width:36,height:36,borderRadius:6,background:`${cp.accent}22`,border:`1px solid ${cp.accent}44`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:cp.accent}}>{cp.short}</div>
                <div>
                  <div style={{fontSize:17,fontWeight:600,color:C.text}}>{cp.label}</div>
                  <div style={{fontSize:11,color:C.textDim}}>Peso: {perspWeights[cp.id]}% del BSC total</div>
                </div>
                <div style={{marginLeft:'auto',padding:'4px 12px',background:evalRole==='maker'?C.blueDim:'rgba(46,168,126,0.12)',borderRadius:3,fontSize:11,color:evalRole==='maker'?C.blue:C.green,border:`1px solid ${evalRole==='maker'?C.blue:C.green}33`}}>
                  {evalRole==='maker'?'Vista Maker':'Vista Checker'}
                </div>
              </div>

              {evalObjs.length===0&&<div style={{textAlign:'center',color:C.textDim,padding:'48px 0'}}>Sin objetivos definidos para esta perspectiva.</div>}

              {evalObjs.map(obj=>(
                <div key={obj.id} style={{marginBottom:14,borderRadius:4,border:`1px solid ${C.border}`,overflow:'hidden'}}>
                  <div style={{padding:'9px 14px',background:C.panel,display:'flex',alignItems:'center',gap:10,borderBottom:`1px solid ${C.border}`}}>
                    <div style={{width:3,height:16,borderRadius:1,background:cp.accent,flexShrink:0}}/>
                    <span style={{fontSize:12,fontWeight:600,color:C.text}}>{obj.title}</span>
                    {obj.desc&&<span style={{fontSize:11,color:C.textDim}}>· {obj.desc}</span>}
                    <span style={{marginLeft:'auto',fontSize:10,color:C.textMid,whiteSpace:'nowrap'}}>Peso obj: {objWeights[obj.id]||0}%</span>
                  </div>
                  {obj.kpis.map((kpi,ki)=>{
                    const ed=evalData[kpi.id]||{};
                    const isAuto=kpi.type==='auto';
                    const canInput=evalRole==='maker'&&!['submitted','approved'].includes(ed.status)&&!isAuto;
                    const canReview=evalRole==='checker'&&ed.status==='submitted';
                    return (
                      <div key={kpi.id} style={{padding:'12px 14px',borderBottom:ki<obj.kpis.length-1?`1px solid ${C.border}`:'none',background:C.bg}}>
                        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:canInput||canReview||isAuto?10:0,flexWrap:'wrap'}}>
                          <span style={{fontSize:12,fontWeight:500,color:C.text,flex:1}}>{kpi.title}</span>
                          {kpi.shared&&<span style={{fontSize:9,padding:'1px 6px',borderRadius:8,background:`${C.amber}15`,color:C.amber,border:`1px solid ${C.amber}30`}}>🤝 Compartido</span>}
                          <span style={{fontSize:9,padding:'2px 7px',borderRadius:10,background:isAuto?'rgba(33,150,196,0.12)':'rgba(124,92,191,0.12)',color:isAuto?'#2196c4':'#7c5cbf',border:`1px solid ${isAuto?'#2196c4':'#7c5cbf'}33`}}>{isAuto?'⚡ API':'✏ Encuesta'}</span>
                          <span style={{fontSize:10,color:C.textDim}}>Meta: {kpi.target}</span>
                          <span style={{fontSize:10,color:C.textDim}}>Peso: {kpiWeights[kpi.id]||0}%</span>
                          <span style={{fontSize:10,padding:'2px 8px',borderRadius:3,background:`${statusColor(ed.status||'')}18`,color:statusColor(ed.status||''),border:`1px solid ${statusColor(ed.status||'')}33`}}>{statusLabel(ed.status||'')}</span>
                        </div>
                        {isAuto&&(
                          <div style={{display:'flex',alignItems:'center',gap:10,padding:'7px 10px',background:'rgba(33,150,196,0.07)',borderRadius:3,border:`1px solid rgba(33,150,196,0.15)`}}>
                            <span style={{fontSize:12,color:'#2196c4'}}>⚡</span>
                            <span style={{fontSize:11,color:C.textMid}}>Valor vía API:</span>
                            <span style={{fontSize:13,fontWeight:600,color:'#2196c4'}}>{ed.value||'—'}</span>
                            {!ed.value&&evalRole==='maker'&&<button onClick={()=>setEvalData(p=>({...p,[kpi.id]:{value:`${(Math.random()*20+5).toFixed(2)}%`,status:'submitted'}}))} style={{...S.btn,fontSize:10,marginLeft:'auto',background:'rgba(33,150,196,0.2)',color:'#2196c4',border:'none'}}>Simular Fetch</button>}
                          </div>
                        )}
                        {canInput&&(
                          <div style={{display:'flex',flexDirection:'column',gap:6}}>
                            <div style={{display:'flex',gap:8}}>
                              <input placeholder={`Valor real (meta: ${kpi.target})`} value={ed.value||''} onChange={e=>setEvalData(p=>({...p,[kpi.id]:{...p[kpi.id],value:e.target.value}}))} style={{...S.input,flex:1}}/>
                              <input placeholder="Comentarios (opcional)" value={ed.notes||''} onChange={e=>setEvalData(p=>({...p,[kpi.id]:{...p[kpi.id],notes:e.target.value}}))} style={{...S.input,flex:1}}/>
                            </div>
                            <div style={{display:'flex',alignItems:'center',gap:8}}>
                              <label style={{fontSize:11,color:C.textMid,cursor:'pointer',padding:'4px 10px',border:`1px dashed ${C.border}`,borderRadius:3,display:'flex',alignItems:'center',gap:6}}>
                                📎 {ed.fileName||'Adjuntar evidencia'}
                                <input type="file" style={{display:'none'}} onChange={e=>setEvalData(p=>({...p,[kpi.id]:{...p[kpi.id],fileName:e.target.files[0]?.name}}))}/>
                              </label>
                              <button onClick={()=>submitKPI(kpi.id)} disabled={!ed.value} style={{...S.btn,marginLeft:'auto',opacity:ed.value?1:0.4}}>Enviar para Aprobación</button>
                            </div>
                          </div>
                        )}
                        {!isAuto&&evalRole==='maker'&&ed.status==='submitted'&&(
                          <div style={{fontSize:11,color:C.amber,padding:'6px 10px',background:`${C.amber}10`,borderRadius:3,border:`1px solid ${C.amber}30`}}>
                            Enviado: <strong>{ed.value}</strong>{ed.notes&&` · ${ed.notes}`}{ed.fileName&&` · 📎 ${ed.fileName}`} — esperando aprobación del Checker
                          </div>
                        )}
                        {!isAuto&&evalRole==='maker'&&ed.status==='rejected'&&(
                          <div style={{fontSize:11,color:C.red,padding:'6px 10px',background:`${C.red}10`,borderRadius:3,border:`1px solid ${C.red}30`,display:'flex',alignItems:'center',gap:8}}>
                            Rechazado: {checkerNotes[kpi.id]||'Sin justificación'}
                            <button onClick={()=>setEvalData(p=>({...p,[kpi.id]:{...p[kpi.id],status:'draft'}}))} style={{...S.ghost,fontSize:10,marginLeft:'auto'}}>Editar y Reenviar</button>
                          </div>
                        )}
                        {ed.status==='approved'&&(
                          <div style={{fontSize:11,padding:'6px 10px',background:`${C.green}10`,borderRadius:3,border:`1px solid ${C.green}30`,color:C.green,display:'flex',gap:12,flexWrap:'wrap'}}>
                            <span>✓ <strong>{ed.value}</strong></span>
                            {ed.notes&&<span style={{color:C.textMid}}>· {ed.notes}</span>}
                            {ed.fileName&&<span style={{color:C.textMid}}>· 📎 {ed.fileName}</span>}
                          </div>
                        )}
                        {canReview&&(
                          <div style={{padding:'10px 12px',background:C.panel,borderRadius:3,border:`1px solid ${C.border}`}}>
                            <div style={{fontSize:9,color:C.textDim,marginBottom:7,textTransform:'uppercase',letterSpacing:1}}>Revisión Checker</div>
                            <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                              <span style={{fontSize:12,color:C.text}}>Valor enviado: <strong>{ed.value}</strong></span>
                              {ed.notes&&<span style={{fontSize:11,color:C.textDim}}>· {ed.notes}</span>}
                              {ed.fileName&&<span style={{fontSize:11,color:C.textDim}}>· 📎 {ed.fileName}</span>}
                              <div style={{display:'flex',gap:6,marginLeft:'auto',alignItems:'center'}}>
                                <input placeholder="Motivo de rechazo (si aplica)" value={checkerNotes[kpi.id]||''} onChange={e=>setCheckerNotes(p=>({...p,[kpi.id]:e.target.value}))} style={{...S.input,width:200,fontSize:11}}/>
                                <button onClick={()=>approveKPI(kpi.id)} style={{...S.btn,background:`${C.green}25`,color:C.green,border:`1px solid ${C.green}44`}}>✓ Aprobar</button>
                                <button onClick={()=>rejectKPI(kpi.id)} style={{...S.ghost,color:C.red,borderColor:`${C.red}40`}}>✗ Rechazar</button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {obj.kpis.length===0&&<div style={{padding:'12px 14px',fontSize:11,color:C.textDim}}>Sin KPIs definidos.</div>}
                </div>
              ))}
              <div style={{display:'flex',justifyContent:'space-between',marginTop:16}}>
                <button onClick={()=>setEvalStep(s=>Math.max(0,s-1))} disabled={evalStep===0} style={{...S.ghost,opacity:evalStep===0?0.3:1}}>← Anterior</button>
                <button onClick={()=>setEvalStep(s=>Math.min(PERSPECTIVES.length-1,s+1))} disabled={evalStep===PERSPECTIVES.length-1} style={{...S.btn,opacity:evalStep===PERSPECTIVES.length-1?0.3:1}}>Siguiente →</button>
              </div>
            </>}
          </div>
        </div>
      </div>
    );
  }

  // ── BUILD MODE ────────────────────────────────────────────────────────────────
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh',background:C.bg,fontFamily:'"Helvetica Neue",Arial,sans-serif',color:C.text,overflow:'hidden',fontSize:13,transition:'background 0.2s,color 0.2s'}}>
      <Header title="Balanced Scorecard Cascade — 2024" extra={<>
        <button onClick={()=>setAddingNode(true)} style={S.ghost}>+ Nivel</button>
        <button onClick={()=>setShowCatalog(v=>!v)} style={{
          ...S.ghost,
          color: showCatalog ? '#fff' : C.blueLight,
          background: showCatalog ? C.blue : 'transparent',
          borderColor: showCatalog ? C.blue : `${C.blueLight}55`,
        }}>📋 Catálogo KPI</button>
        <button onClick={()=>setMode('orgchart')} style={{...S.ghost,color:C.blueLight,borderColor:`${C.blueLight}55`}}>🌐 Org Chart</button>
        <button onClick={()=>{setMode('evaluate');setEvalStep(0);}} style={S.btn}>▶ Evaluar</button>
      </>}/>

      {/* ── Floating KPI Catalog Panel ── */}
      {showCatalog&&(
        <KpiCatalogPanel
          C={C} darkMode={darkMode}
          onClose={()=>setShowCatalog(false)}
          onDragStartCatalog={setDraggingCatalogId}
        />
      )}

      <div style={{display:'flex',flex:1,overflow:'hidden'}}>
        <Sidebar/>

        <div style={{flex:1,overflow:'auto',padding:'16px 20px'}}>
          {/* Node header + perspective weights */}
          <div style={{marginBottom:14}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
              {parentNode&&<span style={{fontSize:11,color:C.textDim}}>Cascada desde <span style={{color:C.blue}}>{parentNode.role}</span> →</span>}
              <span style={{fontSize:15,fontWeight:700,color:C.text}}>{selNode?.role}</span>
              {selNode?.label&&<span style={{fontSize:11,color:C.textDim}}>{selNode.label}</span>}
              <span style={{fontSize:11,color:C.textDim,marginLeft:'auto'}}>{allObjs.length} objetivos · {allKPIs.length} KPIs</span>
            </div>
            {/* Perspective weight bar */}
            <div style={{padding:'8px 12px',background:C.panel,borderRadius:4,border:`1px solid ${C.border}`,transition:'background 0.2s'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                <span style={{fontSize:9,color:C.textDim,letterSpacing:2,textTransform:'uppercase'}}>Pesos por Perspectiva</span>
                <WeightPill total={perspWeightTotal} C={C}/>
              </div>
              <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center'}}>
                {PERSPECTIVES.map(p=>(
                  <div key={p.id} style={{display:'flex',alignItems:'center',gap:5}}>
                    <div style={{width:8,height:8,borderRadius:2,background:p.accent,flexShrink:0}}/>
                    <span style={{fontSize:11,color:C.textMid}}>{p.label}</span>
                    <NumInput value={perspWeights[p.id]} onChange={v=>setPerspWeights(prev=>({...prev,[p.id]:v}))} C={C}/>
                    <span style={{fontSize:10,color:C.textDim}}>%</span>
                  </div>
                ))}
              </div>
              <div style={{display:'flex',height:4,borderRadius:2,overflow:'hidden',marginTop:8,gap:1}}>
                {PERSPECTIVES.map(p=>(<div key={p.id} style={{flex:perspWeights[p.id],background:p.accent,transition:'flex 0.3s'}}/>))}
              </div>
            </div>
          </div>

          {/* 4-quadrant BSC grid */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            {PERSPECTIVES.map(p=>{
              const objs=getObjs(selected,p.id);
              const parentObjs=getParentObjs(selected,p.id);
              const isAdding=addingObj?.perspId===p.id;
              const oTotal=objWeightTotal(p.id);
              return (
                <div key={p.id} style={{background:C.card,border:`1px solid ${C.border}`,borderTop:`2px solid ${p.accent}`,borderRadius:4,padding:14,minHeight:200,transition:'background 0.2s'}}
                  onDragOver={e=>{if(!draggingObjId)return;e.preventDefault();}}
                  onDrop={e=>{if(draggingObjId&&objs.length===0)handleDrop(e,null,p.id);}}>

                  {/* Perspective header */}
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div style={{width:3,height:14,borderRadius:1,background:p.accent}}/>
                      <span style={{fontSize:11,fontWeight:700,color:C.text}}>{p.label}</span>
                      <span style={{fontSize:10,color:p.accent,fontWeight:600}}>{perspWeights[p.id]}%</span>
                      {objs.length>0&&<WeightPill total={oTotal} C={C}/>}
                    </div>
                    <button onClick={()=>{setAddingObj({perspId:p.id});setObjForm({title:'',desc:''}); }} style={{...S.ghost,fontSize:10,padding:'3px 10px',color:p.accent,borderColor:`${p.accent}44`}}>+ Objetivo</button>
                  </div>

                  {/* Parent cascade reference */}
                  {parentObjs.length>0&&(
                    <div style={{marginBottom:8,padding:'6px 8px',background:darkMode?'rgba(255,255,255,0.02)':'rgba(0,0,0,0.02)',borderRadius:3,borderLeft:`2px solid ${p.accent}55`}}>
                      <div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:3,textTransform:'uppercase'}}>↑ Del {parentNode?.role}</div>
                      {parentObjs.map(po=>(<div key={po.id} style={{fontSize:11,color:C.textDim,padding:'1px 0'}}>· {po.title}</div>))}
                    </div>
                  )}

                  {/* Objective cards — drag hint */}
                  {objs.length>1&&<div style={{fontSize:9,color:C.textDim,marginBottom:4,textAlign:'right',opacity:0.6}}>⇅ arrastra para reordenar</div>}

                  {objs.map(obj=>{
                    const kTotal=kpiWeightTotal(obj.id);
                    const isExp=expandedObj===obj.id;
                    const isEditingThisObj=editingObj===obj.id;
                    const isDragging=draggingObjId===obj.id;
                    const isDragOver=dragOverObjId===obj.id;
                    const isCatalogDragOver = isDragOver && draggingCatalogId !== null;

                    // ── Inline edit for objective ───────────────────────────────
                    if (isEditingThisObj) {
                      return (
                        <div key={obj.id} style={{background:C.panel,borderRadius:3,padding:'10px',marginBottom:6,border:`2px solid ${p.accent}55`}}>
                          <div style={{fontSize:10,color:p.accent,marginBottom:6,fontWeight:600}}>✏ Editar Objetivo (doble clic para cancelar)</div>
                          <input autoFocus value={editObjForm.title} onChange={e=>setEditObjForm(f=>({...f,title:e.target.value}))} style={S.input} onKeyDown={e=>e.key==='Escape'&&setEditingObj(null)}/>
                          <input value={editObjForm.desc} onChange={e=>setEditObjForm(f=>({...f,desc:e.target.value}))} placeholder="Descripción" style={{...S.input,marginTop:4}}/>
                          <div style={{display:'flex',gap:6,marginTop:7}}>
                            <button onClick={saveEditObj} style={S.btn}>Guardar</button>
                            <button onClick={()=>setEditingObj(null)} style={S.ghost}>Cancelar</button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={obj.id}
                        draggable
                        onDragStart={e=>{e.stopPropagation();handleDragStart(e,obj.id);}}
                        onDragOver={e=>{e.stopPropagation();handleDragOver(e,obj.id);}}
                        onDrop={e=>{e.stopPropagation();handleDrop(e,obj.id,p.id);}}
                        onDragEnd={handleDragEnd}
                        onDoubleClick={e=>startEditObj(e,obj)}
                        style={{
                          background:isCatalogDragOver?`${C.blue}22`:isDragOver?`${p.accent}18`:C.panel,
                          borderRadius:3,padding:'8px 10px',marginBottom:6,
                          border:isCatalogDragOver?`2px dashed ${C.blue}`:isDragOver?`1px dashed ${p.accent}`:`1px solid ${C.border}`,
                          cursor:'grab',transition:'background 0.12s,border 0.12s',
                          opacity:isDragging?0.4:1,
                          outline:isDragging?`2px dashed ${p.accent}50`:undefined,
                        }}
                        onClick={e=>{if(!isDragging)setExpandedObj(isExp?null:obj.id);}}
                      >
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                          <div style={{flex:1,minWidth:0}}>
                            {obj.linkedParentId&&<div style={{fontSize:9,color:p.accent,marginBottom:1,letterSpacing:1,textTransform:'uppercase'}}>↑ Cascada</div>}
                            <div style={{fontSize:12,fontWeight:600,color:C.text}}>{obj.title}</div>
                            {obj.desc&&<div style={{fontSize:10,color:C.textDim,marginTop:2,lineHeight:1.4}}>{obj.desc}</div>}
                          </div>
                          <div style={{display:'flex',alignItems:'center',gap:5,marginLeft:8,flexShrink:0}} onClick={e=>e.stopPropagation()}>
                            <NumInput value={objWeights[obj.id]||0} onChange={v=>setObjWeights(prev=>({...prev,[obj.id]:v}))} C={C}/>
                            <span style={{fontSize:10,color:C.textDim}}>%</span>
                            <span onClick={e=>{e.stopPropagation();setExpandedObj(isExp?null:obj.id);}} style={{fontSize:10,color:C.textDim,marginLeft:2,cursor:'pointer'}}>{obj.kpis.length} KPI{obj.kpis.length!==1?'s':''} {isExp?'▲':'▼'}</span>
                            <span onClick={e=>{e.stopPropagation();deleteObj(obj.id);}} style={{fontSize:11,color:C.textDim,cursor:'pointer',opacity:0.5,marginLeft:2}}>✕</span>
                          </div>
                        </div>

                        {/* Hint */}
                        {!isExp&&<div style={{fontSize:9,color:isCatalogDragOver?C.blue:C.textDim,marginTop:3,opacity:isCatalogDragOver?1:0.5}}>
                          {isCatalogDragOver?'📋 Suelta para agregar KPI del catálogo':'Doble clic para editar · Clic para KPIs · Arrastra KPI del catálogo'}
                        </div>}

                        {/* Expanded KPI list */}
                        {isExp&&(
                          <div onClick={e=>e.stopPropagation()} style={{marginTop:8,paddingTop:7,borderTop:`1px solid ${C.border}`}}>
                            {obj.kpis.length>0&&<div style={{display:'flex',alignItems:'center',gap:6,marginBottom:6}}>
                              <span style={{fontSize:9,color:C.textDim,letterSpacing:1,textTransform:'uppercase'}}>Pesos KPI</span>
                              <WeightPill total={kTotal} C={C}/>
                            </div>}
                            {obj.kpis.map((kpi,ki)=>{
                              // ── Inline KPI edit ──────────────────────────
                              if (editingKPI===kpi.id) {
                                return (
                                  <div key={kpi.id} style={{padding:'8px',marginBottom:4,background:C.bg,borderRadius:3,border:`1px solid ${p.accent}44`}}>
                                    <div style={{fontSize:10,color:p.accent,marginBottom:5,fontWeight:600}}>✏ Editar KPI</div>
                                    <input autoFocus value={editKPIForm.title} onChange={e=>setEditKPIForm(f=>({...f,title:e.target.value}))} placeholder="Nombre del KPI" style={S.input}/>
                                    <input value={editKPIForm.target} onChange={e=>setEditKPIForm(f=>({...f,target:e.target.value}))} placeholder="Meta" style={{...S.input,marginTop:3}}/>
                                    <div style={{display:'flex',gap:12,marginTop:5,alignItems:'center',flexWrap:'wrap'}}>
                                      {['survey','auto'].map(t=>(
                                        <label key={t} style={{fontSize:11,color:C.textMid,display:'flex',alignItems:'center',gap:4,cursor:'pointer'}}>
                                          <input type="radio" checked={editKPIForm.type===t} onChange={()=>setEditKPIForm(f=>({...f,type:t}))} style={{accentColor:C.blue}}/>{t==='auto'?'⚡ API':'✏ Encuesta'}
                                        </label>
                                      ))}
                                      <label style={{fontSize:11,color:C.amber,display:'flex',alignItems:'center',gap:4,cursor:'pointer',marginLeft:'auto'}}>
                                        <input type="checkbox" checked={editKPIForm.shared} onChange={e=>setEditKPIForm(f=>({...f,shared:e.target.checked,sharedWith:e.target.checked?f.sharedWith:[]}))} style={{accentColor:C.amber}}/>
                                        🤝 Compartido
                                      </label>
                                    </div>
                                    {editKPIForm.shared&&(
                                      <SharedSelector nodes={nodes} currentNodeId={selected} value={editKPIForm.sharedWith} onChange={v=>setEditKPIForm(f=>({...f,sharedWith:v}))} C={C} S={S}/>
                                    )}
                                    <div style={{display:'flex',gap:5,marginTop:7}}>
                                      <button onClick={saveEditKPI} style={S.btn}>Guardar</button>
                                      <button onClick={()=>{setEditingKPI(null);setEditKPICtx(null);}} style={S.ghost}>Cancelar</button>
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <div key={kpi.id}
                                  onDoubleClick={e=>startEditKPI(e,kpi,obj.id)}
                                  style={{display:'flex',alignItems:'center',gap:6,padding:'5px 0',borderBottom:`1px solid ${C.border}`,cursor:'pointer'}}
                                  title="Doble clic para editar">
                                  <span style={{flex:1,fontSize:11,color:C.textMid,lineHeight:1.3}}>· {kpi.title}</span>
                                  {kpi.shared&&(kpi.sharedWith||[]).length>0&&<span style={{fontSize:9,padding:'1px 5px',borderRadius:8,background:`${C.amber}15`,color:C.amber,whiteSpace:'nowrap'}}>🤝</span>}
                                  <span style={{fontSize:9,padding:'1px 5px',borderRadius:8,whiteSpace:'nowrap',background:kpi.type==='auto'?'rgba(33,150,196,0.12)':'rgba(124,92,191,0.12)',color:kpi.type==='auto'?'#2196c4':'#7c5cbf'}}>{kpi.type==='auto'?'⚡':'✏'}</span>
                                  <span style={{fontSize:10,color:C.textDim,whiteSpace:'nowrap'}}>{kpi.target}</span>
                                  <NumInput value={kpiWeights[kpi.id]||0} onChange={v=>setKpiWeights(prev=>({...prev,[kpi.id]:v}))} C={C}/>
                                  <span style={{fontSize:10,color:C.textDim}}>%</span>
                                </div>
                              );
                            })}

                            {/* ── Catalog-drop confirmation modal ── */}
                            {catalogDrop?.objId===obj.id&&(
                              <div onClick={e=>e.stopPropagation()} style={{marginTop:7,padding:'10px',background:C.bg,borderRadius:4,border:`2px solid ${C.blue}`,boxShadow:`0 4px 20px rgba(41,110,200,0.25)`}}>
                                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
                                  <span style={{fontSize:14}}>📋</span>
                                  <div style={{flex:1}}>
                                    <div style={{fontSize:11,fontWeight:700,color:C.text}}>{catalogDrop.catalogKpi.title}</div>
                                    <div style={{display:'flex',gap:6,marginTop:2,flexWrap:'wrap'}}>
                                      <span style={{fontSize:8,color:PERSP_ACCENT[catalogDrop.catalogKpi.perspective]}}>{catalogDrop.catalogKpi.code}</span>
                                      <span style={{fontSize:8,color:C.textDim}}>· {catalogDrop.catalogKpi.unit}</span>
                                      <span style={{fontSize:8,color:C.textDim}}>· {FREQ_LABEL[catalogDrop.catalogKpi.frequency]}</span>
                                      <span style={{fontSize:8,color:catalogDrop.catalogKpi.type==='auto'?'#2196c4':'#7c5cbf'}}>
                                        {catalogDrop.catalogKpi.type==='auto'?'⚡ API':'✏ Encuesta'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div style={{fontSize:9,color:C.textDim,marginBottom:8,padding:'5px 8px',background:`${C.blue}10`,borderRadius:3,lineHeight:1.5}}>
                                  <strong style={{color:C.blueLight}}>API:</strong> {catalogDrop.catalogKpi.apiEndpoint}&nbsp;·&nbsp;
                                  <strong style={{color:C.blueLight}}>Fuente:</strong> {catalogDrop.catalogKpi.source}
                                </div>
                                <div style={{fontSize:10,color:C.textMid,marginBottom:7,fontWeight:600}}>¿Este KPI es compartido con otro ejecutivo?</div>
                                <label style={{display:'flex',alignItems:'center',gap:8,fontSize:11,color:C.amber,cursor:'pointer',marginBottom:6}}>
                                  <input type="checkbox" checked={pendingShared}
                                    onChange={e=>{ setPendingShared(e.target.checked); if(!e.target.checked) setPendingSharedWith([]); }}
                                    style={{accentColor:C.amber,width:14,height:14}}/>
                                  <span style={{fontWeight:600}}>🤝 Compartido con otro ejecutivo</span>
                                </label>
                                {pendingShared&&(
                                  <SharedSelector nodes={nodes} currentNodeId={selected} value={pendingSharedWith} onChange={setPendingSharedWith} C={C} S={S}/>
                                )}
                                <div style={{display:'flex',gap:6,marginTop:9}}>
                                  <button onClick={commitCatalogDrop} style={{...S.btn,flex:1}}>✓ Agregar al Objetivo</button>
                                  <button onClick={()=>setCatalogDrop(null)} style={S.ghost}>Cancelar</button>
                                </div>
                              </div>
                            )}

                            {/* Add KPI form */}
                            {addingKPI===obj.id?(
                              <div style={{marginTop:7,padding:'8px',background:C.bg,borderRadius:3,border:`1px solid ${C.border}`}}>
                                <input placeholder="Nombre del KPI" value={kpiForm.title} onChange={e=>setKpiForm(p=>({...p,title:e.target.value}))} style={S.input}/>
                                <input placeholder="Meta (ej. ≥15%)" value={kpiForm.target} onChange={e=>setKpiForm(p=>({...p,target:e.target.value}))} style={{...S.input,marginTop:3}}/>
                                <div style={{display:'flex',gap:12,marginTop:5,alignItems:'center',flexWrap:'wrap'}}>
                                  {['survey','auto'].map(t=>(
                                    <label key={t} style={{fontSize:11,color:C.textMid,display:'flex',alignItems:'center',gap:4,cursor:'pointer'}}>
                                      <input type="radio" checked={kpiForm.type===t} onChange={()=>setKpiForm(p=>({...p,type:t}))} style={{accentColor:C.blue}}/>{t==='auto'?'⚡ API Automático':'✏ Encuesta'}
                                    </label>
                                  ))}
                                  <label style={{fontSize:11,color:C.amber,display:'flex',alignItems:'center',gap:4,cursor:'pointer',marginLeft:'auto'}}>
                                    <input type="checkbox" checked={kpiForm.shared} onChange={e=>setKpiForm(p=>({...p,shared:e.target.checked,sharedWith:e.target.checked?p.sharedWith:[]}))} style={{accentColor:C.amber}}/>
                                    🤝 Compartido
                                  </label>
                                </div>
                                {kpiForm.shared&&(
                                  <SharedSelector nodes={nodes} currentNodeId={selected} value={kpiForm.sharedWith} onChange={v=>setKpiForm(p=>({...p,sharedWith:v}))} C={C} S={S}/>
                                )}
                                <div style={{display:'flex',gap:4,marginTop:5}}>
                                  <button onClick={()=>saveKPI(obj.id)} style={S.btn}>Agregar KPI</button>
                                  <button onClick={()=>setAddingKPI(null)} style={S.ghost}>Cancelar</button>
                                </div>
                              </div>
                            ):(
                              <button onClick={()=>setAddingKPI(obj.id)} style={{...S.ghost,marginTop:5,fontSize:10,color:p.accent,borderColor:`${p.accent}33`,padding:'3px 8px'}}>+ KPI</button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Add objective form */}
                  {isAdding&&(
                    <div style={{background:C.panel,borderRadius:3,padding:10,border:`1px solid ${p.accent}33`}}>
                      <input autoFocus placeholder="Título del objetivo" value={objForm.title} onChange={e=>setObjForm(f=>({...f,title:e.target.value}))} style={S.input} onKeyDown={e=>e.key==='Enter'&&saveObj(p.id,null)}/>
                      <input placeholder="Descripción (opcional)" value={objForm.desc} onChange={e=>setObjForm(f=>({...f,desc:e.target.value}))} style={{...S.input,marginTop:3}}/>
                      {parentObjs.length>0&&(
                        <div style={{marginTop:8}}>
                          <div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:3,textTransform:'uppercase'}}>Vincular con objetivo de {parentNode?.role}:</div>
                          {parentObjs.map(po=>(<button key={po.id} onClick={()=>saveObj(p.id,po.id)} style={{...S.ghost,display:'block',width:'100%',textAlign:'left',marginBottom:2,fontSize:10,padding:'4px 8px'}}>↑ {po.title}</button>))}
                          <div style={{fontSize:10,color:C.textDim,textAlign:'center',margin:'4px 0'}}>— o sin vinculación —</div>
                        </div>
                      )}
                      <div style={{display:'flex',gap:4,marginTop:6}}>
                        <button onClick={()=>saveObj(p.id,null)} style={S.btn}>Guardar</button>
                        <button onClick={()=>setAddingObj(null)} style={S.ghost}>Cancelar</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}