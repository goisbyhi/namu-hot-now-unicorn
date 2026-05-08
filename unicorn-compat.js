(() => {
    'use strict';

    const root = globalThis;
    const originalGM = root.GM || {};
    const nativeRequest =
        root.GM_xmlhttpRequest ||
        root.GM_xmlHttpRequest ||
        originalGM.xmlHttpRequest ||
        originalGM.xmlhttpRequest;
    const nativeGetValue = originalGM.getValue || root.GM_getValue;
    const nativeSetValue = originalGM.setValue || root.GM_setValue;
    const storagePrefix = 'namu-hot-now:';

    try {
        if (!root.GM) {
            root.GM = originalGM;
        }
    } catch (_) {
        // Some managers expose GM as a read-only binding. The captured object is still usable.
    }

    function toPromise(value) {
        return value && typeof value.then === 'function' ? value : Promise.resolve(value);
    }

    async function gmGetValue(key, defaultValue) {
        if (typeof nativeGetValue === 'function') {
            try {
                const value = await toPromise(nativeGetValue.call(originalGM, key, defaultValue));
                return value === undefined ? defaultValue : value;
            } catch (error) {
                console.warn('[Namu Hot Now] GM.getValue failed, using localStorage fallback.', error);
            }
        }

        try {
            const rawValue = root.localStorage && root.localStorage.getItem(storagePrefix + key);
            return rawValue === null || rawValue === undefined ? defaultValue : JSON.parse(rawValue);
        } catch (error) {
            console.warn('[Namu Hot Now] localStorage get failed.', error);
            return defaultValue;
        }
    }

    async function gmSetValue(key, value) {
        if (typeof nativeSetValue === 'function') {
            try {
                await toPromise(nativeSetValue.call(originalGM, key, value));
                return;
            } catch (error) {
                console.warn('[Namu Hot Now] GM.setValue failed, using localStorage fallback.', error);
            }
        }

        try {
            if (root.localStorage) {
                root.localStorage.setItem(storagePrefix + key, JSON.stringify(value));
            }
        } catch (error) {
            console.warn('[Namu Hot Now] localStorage set failed.', error);
        }
    }

    function isArcaAppListRequest(url) {
        return /^https:\/\/arca\.live\/api\/app\/list\/channel\/namuhotnow(?:\?|$)/.test(url || '');
    }

    function pageFromApiUrl(url) {
        try {
            const parsedUrl = new URL(url);
            return parsedUrl.searchParams.has('before') ? 2 : 1;
        } catch (_) {
            return 1;
        }
    }

    function callNativeRequest(details) {
        if (typeof nativeRequest === 'function') {
            return nativeRequest(details);
        }

        const controller = new AbortController();
        fetch(details.url, {
            method: details.method || 'GET',
            cache: details.nocache ? 'no-store' : 'default',
            signal: controller.signal
        })
            .then((response) => response.text().then((text) => {
                const payload = {
                    readyState: 4,
                    status: response.status,
                    statusText: response.statusText,
                    response: text,
                    responseText: text,
                    finalUrl: response.url
                };

                if (response.ok) {
                    details.onload && details.onload(payload);
                } else {
                    details.onerror && details.onerror(payload);
                }
            }))
            .catch((error) => {
                details.onerror && details.onerror(error);
            });

        return {
            abort() {
                controller.abort();
            }
        };
    }

    function requestText(url) {
        return new Promise((resolve, reject) => {
            callNativeRequest({
                method: 'GET',
                url,
                nocache: true,
                onload(response) {
                    if (response.status >= 200 && response.status < 400) {
                        resolve(response.responseText || '');
                    } else {
                        reject(new Error(`Request failed with HTTP ${response.status}`));
                    }
                },
                onerror(error) {
                    reject(error instanceof Error ? error : new Error('Request failed'));
                },
                ontimeout() {
                    reject(new Error('Request timed out'));
                }
            });
        });
    }

    function parseArcaHtml(html) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const rows = Array.from(
            doc.querySelectorAll('.article-list .list-table a.vrow.column[href^="/b/namuhotnow/"]:not(.notice)')
        );

        return rows.map((row) => {
            const href = row.getAttribute('href') || '';
            const idMatch = href.match(/\/b\/namuhotnow\/(\d+)/);
            const id = idMatch ? Number(idMatch[1]) : 0;
            const titleElement = row.querySelector('.title');
            const badgesElement = row.querySelector('.badges');
            const timeElement = row.querySelector('time[datetime]');
            const title = titleElement ? titleElement.textContent.replace(/\s+/g, ' ').trim() : '';
            const categoryDisplayName = badgesElement
                ? badgesElement.textContent.replace(/\s+/g, '').trim()
                : '이왜실?';

            return {
                id,
                title,
                categoryDisplayName: categoryDisplayName || '이왜실?',
                createdAt: timeElement ? timeElement.getAttribute('datetime') : new Date().toISOString()
            };
        }).filter((article) => article.id && article.title);
    }

    async function respondWithHtmlBackedApi(details) {
        const page = pageFromApiUrl(details.url);
        const html = await requestText(`https://arca.live/b/namuhotnow?p=${page}`);
        const responseText = JSON.stringify({ articles: parseArcaHtml(html) });

        details.onload && details.onload({
            readyState: 4,
            status: 200,
            statusText: 'OK',
            response: responseText,
            responseText,
            finalUrl: `https://arca.live/b/namuhotnow?p=${page}`
        });
    }

    function gmXmlHttpRequest(details) {
        if (details && isArcaAppListRequest(details.url)) {
            let aborted = false;

            Promise.resolve()
                .then(() => respondWithHtmlBackedApi(details))
                .catch((error) => {
                    if (!aborted) {
                        details.onerror && details.onerror(error);
                    }
                });

            return {
                abort() {
                    aborted = true;
                }
            };
        }

        return callNativeRequest(details);
    }

    try {
        originalGM.getValue = gmGetValue;
        originalGM.setValue = gmSetValue;
        originalGM.xmlHttpRequest = gmXmlHttpRequest;
    } catch (_) {
        // If GM is not writable, keep the legacy globals patched below.
    }

    try {
        root.GM_xmlhttpRequest = gmXmlHttpRequest;
        root.GM_xmlHttpRequest = gmXmlHttpRequest;
    } catch (_) {}
})();
