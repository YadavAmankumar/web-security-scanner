const scanSecurityHeaders = async (targetUrl) => {
  const urlObject = new URL(targetUrl);
  const isSecureProtocol = urlObject.protocol === 'https:';

  const defaults = {
    https: isSecureProtocol,
    contentSecurityPolicy: null,
    xFrameOptions: null,
    strictTransportSecurity: null,
    xContentTypeOptions: null
  };

  const fetchOptions = {
    method: 'HEAD',
    redirect: 'follow',
    timeout: 10000
  };

  let response;
  try {
    try {
      response = await fetch(targetUrl, fetchOptions);
      if (response.status === 405 || response.status === 501 || response.status === 403) {
        response = await fetch(targetUrl, { ...fetchOptions, method: 'GET' });
      }
    } catch (headError) {
      console.warn(`[Security Scanner] HEAD request failed, attempting GET: ${headError.message}`);
      response = await fetch(targetUrl, { ...fetchOptions, method: 'GET' });
    }
  } catch (error) {
    console.warn(`[Security Scanner] Both HEAD and GET requests failed for ${targetUrl}: ${error.message}`);
    return defaults;
  }

  try {
    const headers = response.headers;
    return {
      https: isSecureProtocol,
      contentSecurityPolicy: headers.get('content-security-policy') || null,
      xFrameOptions: headers.get('x-frame-options') || headers.get('frame-options') || null,
      strictTransportSecurity: headers.get('strict-transport-security') || null,
      xContentTypeOptions: headers.get('x-content-type-options') || null
    };
  } catch (parseError) {
    console.warn(`[Security Scanner] Error parsing response headers for ${targetUrl}: ${parseError.message}`);
    return defaults;
  }
};

module.exports = {
  scanSecurityHeaders
};
