const detectTechnologies = async (targetUrl) => {
  try {
    let response;
    let html = '';
    
    try {
      response = await fetch(targetUrl, { 
        method: 'GET', 
        redirect: 'follow',
        timeout: 10000 
      });
      html = await response.text();
    } catch (fetchError) {
      console.warn(`[Technology Detection] Fetch failed for ${targetUrl}: ${fetchError.message}`);
      return [];
    }

    if (!html || typeof html !== 'string') {
      return [];
    }

    const headers = {
      server: response.headers.get('server') || '',
      poweredBy: response.headers.get('x-powered-by') || ''
    };

    const source = html.toLowerCase();
    const technologies = new Set();

    const check = (condition, name) => {
      if (condition) {
        technologies.add(name);
      }
    };

    try {
      check(/react(\.dom|dom)?/.test(source) || source.includes('data-reactroot'), 'React');
      check(/angular(\.js)?|@angular/.test(source), 'Angular');
      check(/vue(\.js)?/.test(source) || source.includes('new vue'), 'Vue');
      check(source.includes('wp-content') || source.includes('wordpress'), 'WordPress');
      check(headers.poweredBy.toLowerCase().includes('php') || source.includes('.php'), 'PHP');
      check(headers.server.toLowerCase().includes('apache'), 'Apache');
      check(headers.server.toLowerCase().includes('nginx'), 'Nginx');
      check(headers.poweredBy.toLowerCase().includes('express'), 'Express');
      check(source.includes('bootstrap') || source.includes('bootstrap.min.css'), 'Bootstrap');
      check(source.includes('jquery') || source.includes('jquery.min.js'), 'jQuery');
      check(source.includes('gtag(') || source.includes('google-analytics') || source.includes('analytics.js'), 'Google Analytics');
      check(source.includes('<meta name="generator" content="wordpress"'), 'WordPress');
      check(source.includes('window.dataLayer') || source.includes('gtm.js'), 'Google Analytics');
    } catch (parseError) {
      console.warn(`[Technology Detection] Parse error for ${targetUrl}: ${parseError.message}`);
      return [];
    }

    return Array.from(technologies);
  } catch (error) {
    console.warn(`[Technology Detection] Unexpected error for ${targetUrl}: ${error.message}`);
    return [];
  }
};

module.exports = {
  detectTechnologies
};
