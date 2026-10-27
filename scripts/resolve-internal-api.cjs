const dns = require("node:dns");
const net = require("node:net");

const internalHost = String(process.env.INTERNAL_API_HOST || "").toLowerCase();
const internalAddress = String(process.env.INTERNAL_API_ADDRESS || "");
const family = net.isIP(internalAddress);

if (internalHost && family) {
  const originalLookup = dns.lookup.bind(dns);
  const originalPromiseLookup = dns.promises.lookup.bind(dns.promises);

  dns.lookup = (hostname, options, callback) => {
    let lookupOptions = options;
    let done = callback;

    if (typeof lookupOptions === "function") {
      done = lookupOptions;
      lookupOptions = {};
    }

    if (String(hostname).toLowerCase() !== internalHost) {
      return originalLookup(hostname, lookupOptions, done);
    }

    const all = Boolean(lookupOptions && typeof lookupOptions === "object" && lookupOptions.all);

    process.nextTick(() => {
      if (all) {
        done(null, [{ address: internalAddress, family }]);
        return;
      }

      done(null, internalAddress, family);
    });
  };

  dns.promises.lookup = async (hostname, options) => {
    if (String(hostname).toLowerCase() !== internalHost) {
      return originalPromiseLookup(hostname, options);
    }

    if (options && typeof options === "object" && options.all) {
      return [{ address: internalAddress, family }];
    }

    return { address: internalAddress, family };
  };
}
