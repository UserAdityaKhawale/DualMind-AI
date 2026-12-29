import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const LANGUAGES = [
  { id: 'en', nativeName: 'English' },
  { id: 'hi', nativeName: 'हिन्दी' },
  { id: 'zh-CN', nativeName: '简体中文' },
  { id: 'es', nativeName: 'Español' },
];

const messages = {
  hi: {
    Product: 'उत्पाद', Dashboard: 'डैशबोर्ड', Workspace: 'वर्कस्पेस', History: 'इतिहास', Settings: 'सेटिंग्स', Docs: 'दस्तावेज़', Home: 'होम',
    'Open navigation menu': 'नेविगेशन मेनू खोलें', 'Open Workspace': 'वर्कस्पेस खोलें', 'New comparison': 'नई तुलना', 'Compare workspace': 'तुलना वर्कस्पेस', 'Settings & keys': 'सेटिंग्स और कुंजियाँ', 'Recent debates': 'हाल की चर्चाएँ',
    Configuration: 'कॉन्फ़िगरेशन', 'Settings & Provider Keys': 'सेटिंग्स और प्रदाता कुंजियाँ', Language: 'भाषा',
    'Choose the language used across DualMind AI. Your choice is saved in this browser.': 'DualMind AI में उपयोग की जाने वाली भाषा चुनें। आपकी पसंद इस ब्राउज़र में सहेजी जाएगी।',
    'Your language preference is stored locally and is not sent with provider requests.': 'आपकी भाषा प्राथमिकता स्थानीय रूप से सहेजी जाती है और प्रदाता अनुरोधों के साथ नहीं भेजी जाती।',
    'In-Memory Key Policy': 'मेमोरी में कुंजी नीति', 'AI Provider API Keys': 'AI प्रदाता API कुंजियाँ', 'Hold to reveal': 'दिखाने के लिए दबाए रखें', '5s timed': '5 सेकंड दिखाएँ', Done: 'पूरा', Test: 'जाँचें', Clear: 'हटाएँ', Edit: 'बदलें', 'Not configured': 'कॉन्फ़िगर नहीं', 'Verified in tab': 'टैब में सत्यापित', 'Test failed': 'जाँच विफल', 'Testing…': 'जाँच हो रही है…', 'Entered in tab': 'टैब में दर्ज',
    Appearance: 'दिखावट', 'Color Theme': 'रंग थीम', 'Display mode': 'डिस्प्ले मोड', 'Next Palette': 'अगला पैलेट', 'Model Preferences': 'मॉडल प्राथमिकताएँ', 'Preferred Synthesis Model': 'पसंदीदा संश्लेषण मॉडल', 'Max Parallel Requests': 'अधिकतम समानांतर अनुरोध', 'Purge Local IndexedDB History': 'स्थानीय IndexedDB इतिहास मिटाएँ', 'Purge All Data': 'सारा डेटा मिटाएँ',
    Overview: 'अवलोकन', 'Workspace Overview': 'वर्कस्पेस अवलोकन', 'Ask Multiple Minds': 'कई AI से पूछें', 'Compare Responses': 'जवाबों की तुलना करें', 'Recent Comparisons': 'हाल की तुलनाएँ', 'View all history →': 'पूरा इतिहास देखें →', 'Saved debates': 'सहेजी गई चर्चाएँ', 'Configured providers': 'कॉन्फ़िगर किए प्रदाता', 'Selected models': 'चुने गए मॉडल',
    'Compare model answers': 'मॉडल के जवाबों की तुलना करें', 'See how it works': 'जानें यह कैसे काम करता है', 'How DualMind AI Works': 'DualMind AI कैसे काम करता है', 'Frequently Asked Questions': 'अक्सर पूछे जाने वाले प्रश्न', 'Read the full documentation': 'पूरा दस्तावेज़ पढ़ें', 'One question. Three perspectives. A clearer answer.': 'एक सवाल। तीन नज़रिए। ज़्यादा स्पष्ट जवाब।', 'Quick answers': 'संक्षिप्त जवाब',
    'Debate history': 'चर्चा इतिहास', 'Browser-local archive': 'ब्राउज़र में स्थानीय संग्रह', 'Search local debate history': 'स्थानीय चर्चा इतिहास खोजें', 'Search prompts, models, or synthesized answers…': 'प्रॉम्प्ट, मॉडल या संश्लेषित जवाब खोजें…', 'Export all': 'सभी निर्यात करें', Purge: 'मिटाएँ', Open: 'खोलें', 'Export as Markdown': 'Markdown के रूप में निर्यात करें', 'Delete conversation': 'चर्चा हटाएँ', 'No saved debates yet': 'अभी कोई चर्चा सहेजी नहीं गई', 'No matching debates': 'कोई मेल खाती चर्चा नहीं', 'Start a Comparison': 'तुलना शुरू करें',
    'AI Comparison Workspace': 'AI तुलना वर्कस्पेस', 'Multi-model comparison': 'मल्टी-मॉडल तुलना', 'Directed Cross-Review': 'निर्देशित पार-समीक्षा', 'Final synthesis': 'अंतिम संश्लेषण', Answers: 'जवाब', 'Peer review': 'सहकर्मी समीक्षा', Synthesis: 'संश्लेषण', 'Choose models': 'मॉडल चुनें', 'Add key': 'कुंजी जोड़ें', Ready: 'तैयार', Stop: 'रोकें', 'Retry Failed Reviews': 'विफल समीक्षाएँ फिर चलाएँ', 'Proceed to Synthesis': 'संश्लेषण पर जाएँ', 'No peer reviews yet': 'अभी कोई सहकर्मी समीक्षा नहीं', 'No synthesis available yet': 'अभी संश्लेषण उपलब्ध नहीं',
    'Switch to light mode': 'लाइट मोड पर जाएँ', 'Switch to dark mode': 'डार्क मोड पर जाएँ', 'How it works': 'यह कैसे काम करता है', Security: 'सुरक्षा', FAQ: 'सामान्य प्रश्न', 'Explore on GitHub': 'GitHub पर देखें', 'Check on GitHub': 'GitHub पर देखें',
  },
  'zh-CN': {
    Product: '产品', Dashboard: '仪表盘', Workspace: '工作区', History: '历史记录', Settings: '设置', Docs: '文档', Home: '首页',
    'Open navigation menu': '打开导航菜单', 'Open Workspace': '打开工作区', 'New comparison': '新建比较', 'Compare workspace': '比较工作区', 'Settings & keys': '设置与密钥', 'Recent debates': '最近的讨论',
    Configuration: '配置', 'Settings & Provider Keys': '设置与服务商密钥', Language: '语言',
    'Choose the language used across DualMind AI. Your choice is saved in this browser.': '选择 DualMind AI 的界面语言。该设置保存在此浏览器中。',
    'Your language preference is stored locally and is not sent with provider requests.': '语言偏好仅保存在本地，不会随服务商请求发送。',
    'In-Memory Key Policy': '密钥内存策略', 'AI Provider API Keys': 'AI 服务商 API 密钥', 'Hold to reveal': '按住以显示', '5s timed': '显示 5 秒', Done: '完成', Test: '测试', Clear: '清除', Edit: '编辑', 'Not configured': '未配置', 'Verified in tab': '已在此标签页验证', 'Test failed': '测试失败', 'Testing…': '正在测试…', 'Entered in tab': '已在此标签页输入',
    Appearance: '外观', 'Color Theme': '配色主题', 'Display mode': '显示模式', 'Next Palette': '下一个配色', 'Model Preferences': '模型偏好', 'Preferred Synthesis Model': '首选综合模型', 'Max Parallel Requests': '最大并行请求数', 'Purge Local IndexedDB History': '清除本地 IndexedDB 历史记录', 'Purge All Data': '清除所有数据',
    Overview: '概览', 'Workspace Overview': '工作区概览', 'Ask Multiple Minds': '向多个模型提问', 'Compare Responses': '比较回答', 'Recent Comparisons': '最近的比较', 'View all history →': '查看全部历史 →', 'Saved debates': '已保存讨论', 'Configured providers': '已配置服务商', 'Selected models': '已选模型',
    'Compare model answers': '比较模型回答', 'See how it works': '了解工作方式', 'How DualMind AI Works': 'DualMind AI 的工作方式', 'Frequently Asked Questions': '常见问题', 'Read the full documentation': '阅读完整文档', 'One question. Three perspectives. A clearer answer.': '一个问题，三种视角，一个更清晰的答案。', 'Quick answers': '快速解答',
    'Debate history': '讨论历史', 'Browser-local archive': '浏览器本地存档', 'Search local debate history': '搜索本地讨论历史', 'Search prompts, models, or synthesized answers…': '搜索提示词、模型或综合回答…', 'Export all': '全部导出', Purge: '清除', Open: '打开', 'Export as Markdown': '导出为 Markdown', 'Delete conversation': '删除讨论', 'No saved debates yet': '暂无已保存的讨论', 'No matching debates': '没有匹配的讨论', 'Start a Comparison': '开始比较',
    'AI Comparison Workspace': 'AI 比较工作区', 'Multi-model comparison': '多模型比较', 'Directed Cross-Review': '定向交叉评审', 'Final synthesis': '最终综合', Answers: '回答', 'Peer review': '互评', Synthesis: '综合', 'Choose models': '选择模型', 'Add key': '添加密钥', Ready: '就绪', Stop: '停止', 'Retry Failed Reviews': '重试失败的评审', 'Proceed to Synthesis': '继续生成综合', 'No peer reviews yet': '暂无互评', 'No synthesis available yet': '暂无综合结果',
    'Switch to light mode': '切换到浅色模式', 'Switch to dark mode': '切换到深色模式', 'How it works': '工作方式', Security: '安全', FAQ: '常见问题', 'Explore on GitHub': '在 GitHub 上查看', 'Check on GitHub': '在 GitHub 上查看',
  },
  es: {
    Product: 'Producto', Dashboard: 'Panel', Workspace: 'Espacio de trabajo', History: 'Historial', Settings: 'Configuración', Docs: 'Documentación', Home: 'Inicio',
    'Open navigation menu': 'Abrir menú de navegación', 'Open Workspace': 'Abrir espacio de trabajo', 'New comparison': 'Nueva comparación', 'Compare workspace': 'Espacio de comparación', 'Settings & keys': 'Configuración y claves', 'Recent debates': 'Debates recientes',
    Configuration: 'Configuración', 'Settings & Provider Keys': 'Configuración y claves de proveedores', Language: 'Idioma',
    'Choose the language used across DualMind AI. Your choice is saved in this browser.': 'Elige el idioma de DualMind AI. La preferencia se guarda en este navegador.',
    'Your language preference is stored locally and is not sent with provider requests.': 'El idioma se guarda localmente y no se envía en solicitudes a proveedores.',
    'In-Memory Key Policy': 'Política de claves en memoria', 'AI Provider API Keys': 'Claves API de proveedores', 'Hold to reveal': 'Mantener para mostrar', '5s timed': 'Mostrar 5 s', Done: 'Listo', Test: 'Probar', Clear: 'Borrar', Edit: 'Editar', 'Not configured': 'Sin configurar', 'Verified in tab': 'Verificada en esta pestaña', 'Test failed': 'Prueba fallida', 'Testing…': 'Probando…', 'Entered in tab': 'Introducida en esta pestaña',
    Appearance: 'Apariencia', 'Color Theme': 'Tema de color', 'Display mode': 'Modo de visualización', 'Next Palette': 'Siguiente paleta', 'Model Preferences': 'Preferencias de modelos', 'Preferred Synthesis Model': 'Modelo de síntesis preferido', 'Max Parallel Requests': 'Máximo de solicitudes paralelas', 'Purge Local IndexedDB History': 'Borrar historial local de IndexedDB', 'Purge All Data': 'Borrar todos los datos',
    Overview: 'Resumen', 'Workspace Overview': 'Resumen del espacio de trabajo', 'Ask Multiple Minds': 'Pregunta a varios modelos', 'Compare Responses': 'Comparar respuestas', 'Recent Comparisons': 'Comparaciones recientes', 'View all history →': 'Ver todo el historial →', 'Saved debates': 'Debates guardados', 'Configured providers': 'Proveedores configurados', 'Selected models': 'Modelos seleccionados',
    'Compare model answers': 'Comparar respuestas de modelos', 'See how it works': 'Ver cómo funciona', 'How DualMind AI Works': 'Cómo funciona DualMind AI', 'Frequently Asked Questions': 'Preguntas frecuentes', 'Read the full documentation': 'Leer toda la documentación', 'One question. Three perspectives. A clearer answer.': 'Una pregunta. Tres perspectivas. Una respuesta más clara.', 'Quick answers': 'Respuestas rápidas',
    'Debate history': 'Historial de debates', 'Browser-local archive': 'Archivo local del navegador', 'Search local debate history': 'Buscar en el historial local', 'Search prompts, models, or synthesized answers…': 'Buscar preguntas, modelos o síntesis…', 'Export all': 'Exportar todo', Purge: 'Borrar', Open: 'Abrir', 'Export as Markdown': 'Exportar como Markdown', 'Delete conversation': 'Eliminar conversación', 'No saved debates yet': 'Aún no hay debates guardados', 'No matching debates': 'No hay debates coincidentes', 'Start a Comparison': 'Iniciar comparación',
    'AI Comparison Workspace': 'Espacio de comparación de IA', 'Multi-model comparison': 'Comparación de varios modelos', 'Directed Cross-Review': 'Revisión cruzada dirigida', 'Final synthesis': 'Síntesis final', Answers: 'Respuestas', 'Peer review': 'Revisión por pares', Synthesis: 'Síntesis', 'Choose models': 'Elegir modelos', 'Add key': 'Añadir clave', Ready: 'Listo', Stop: 'Detener', 'Retry Failed Reviews': 'Reintentar revisiones fallidas', 'Proceed to Synthesis': 'Continuar a la síntesis', 'No peer reviews yet': 'Aún no hay revisiones', 'No synthesis available yet': 'Aún no hay síntesis disponible',
    'Switch to light mode': 'Cambiar a modo claro', 'Switch to dark mode': 'Cambiar a modo oscuro', 'How it works': 'Cómo funciona', Security: 'Seguridad', FAQ: 'Preguntas frecuentes', 'Explore on GitHub': 'Ver en GitHub', 'Check on GitHub': 'Ver en GitHub',
  },
};

const LocaleContext = createContext({ locale: 'en', setLocale: () => {}, t: (value) => value });

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem('dualmind-language');
    return ['en', 'hi', 'zh-CN', 'es'].includes(saved) ? saved : 'en';
  });

  useEffect(() => {
    window.localStorage.setItem('dualmind-language', locale);
    document.documentElement.lang = locale === 'zh-CN' ? 'zh-Hans' : locale;
    document.documentElement.dir = 'ltr';
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t: (message) => messages[locale]?.[message] ?? message }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
