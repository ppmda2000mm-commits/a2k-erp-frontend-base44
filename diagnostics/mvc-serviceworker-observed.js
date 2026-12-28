(function () {
    'use strict';

    var version = 'v1.1::A2000CloudERP';
    var offlineUrl = "/";
    var urlsToCache = ["/", "/MSLogin", "/Login", "/Home",
        "/MSCompanyList", "/WelcomePage/WorkflowHome/9", "/Sales/WorkflowSL/14",
        "/Sales/POS/16", "/Sales/POSCashSales/10", "/Sales/POSCustomerDisplay/170",
        "/Content/assets/global/plugins/bootstrap/fonts/glyphicons-halflings-regular.woff2",
        "/Content/assets/global/plugins/bootstrap/fonts/glyphicons-halflings-regular.woff",
        "/Content/assets/global/plugins/bootstrap/fonts/glyphicons-halflings-regular.ttf"
    ];

    // Store core files in a cache (including a page to display when offline)
    function updateStaticCache() {
        return caches.open(version)
            .then(function (cache) {
                return cache.addAll(urlsToCache);
            });
    }

    function addToCache(request, response) {
        if (!response.ok && response.type !== 'opaque')
            return;

        var copy = response.clone();
        caches.open(version)
            .then(function (cache) {
                return cache.put(request, copy);
            }).catch(logFetchFailure);
    }

    function logFetchFailure(error) {
        // Keep the complete frame stack; remove URL queries and bearer credentials.
        var stack = String(error && error.stack || error || 'Unknown worker error')
            .replace(/https?:\/\/[^\s)]+/g, function (url) { return url.replace(/\?[^\s)]*/, '?<redacted>'); })
            .replace(/Bearer\s+[^\s]+/gi, 'Bearer <redacted>');
        console.error('[ERP serviceworker] FETCH_HANDLER_FAILURE\n' + stack);
    }
    function respondWithResponse(event, promise) {
        event.respondWith(Promise.resolve(promise).then(function (response) {
            if (!(response instanceof Response)) throw new TypeError('Fetch handler returned no Response.');
            return response;
        }).catch(function (error) {
            logFetchFailure(error);
            return Response.error();
        }));
    }
    function serveOfflineImage(request) {
        if ((request.headers.get('Accept') || '').indexOf('image') !== -1) {
            return new Response('<svg role="img" aria-labelledby="offline-title" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><title id="offline-title">Offline</title><g fill="none" fill-rule="evenodd"><path fill="#D8D8D8" d="M0 0h400v300H0z"/><text fill="#9B9B9B" font-family="Helvetica Neue,Arial,Helvetica,sans-serif" font-size="72" font-weight="bold"><tspan x="93" y="172">offline</tspan></text></g></svg>', { headers: { 'Content-Type': 'image/svg+xml' } });
        }
        return new Response('Connection unavailable. Please retry.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
    }

    self.addEventListener('install', function (event) {
        event.waitUntil(updateStaticCache().catch(logFetchFailure).then(function () { return self.skipWaiting(); }));
    });

    self.addEventListener('activate', function (event) {
        event.waitUntil(
            caches.keys()
                .then(function (keys) {
                    // Remove caches whose name is no longer valid
                    return Promise.all(keys
                        .filter(function (key) {
                            return key.indexOf(version) !== 0;
                        })
                        .map(function (key) {
                            return caches.delete(key);
                        })
                    );
                })
        );
    });

    self.addEventListener('fetch', function (event) {
        var request = event.request;

        // Mutations and JSON/auth/validation reads must never get cached HTML or offline success.
        if (request.method !== 'GET' || request.url.match(/\/browserLink/ig) || (request.headers.get('Accept') || '').indexOf('application/json') !== -1) return;

        if ((request.headers.get('Accept') || '').indexOf('text/html') !== -1) {
            respondWithResponse(event, 
                fetch(request)
                    .then(function (response) {
                        addToCache(request, response);
                        return response;
                    })
                    .catch(function () {
                        return caches.match(request)
                            .then(function (response) {
                                return response || caches.match(offlineUrl).then(function (offline) { return offline || serveOfflineImage(request); });
                            });
                    })
            );
            return;
        }

        if (request.url.match(/(\?|&)v=/ig)) {
            respondWithResponse(event, 
                caches.match(request)
                    .then(function (response) {
                        return response || fetch(request)
                            .then(function (response) {
                                addToCache(request, response);
                                return response || serveOfflineImage(request);
                            })
                            .catch(function () {
                                return serveOfflineImage(request);
                            });
                    })
            );
            return;
        }

        respondWithResponse(event, 
            fetch(request)
                .then(function (response) {
                    addToCache(request, response);
                    return response;
                })
                .catch(function () {
                    return caches.match(request)
                        .then(function (response) {
                            return response || serveOfflineImage(request);
                        })
                        .catch(function () {
                            return serveOfflineImage(request);
                        });
                })
        );
    });

})();