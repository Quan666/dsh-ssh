'use strict';

module.exports = {
  Client: require('./ssh2/lib/client.cjs'),
  get Server() { return require('./ssh2/lib/server.cjs'); }, // loopback tests only
  utils: {
    parseKey: require('./ssh2/lib/protocol/keyParser.cjs').parseKey,
    generateKeyPairSync: require('./ssh2/lib/keygen.cjs').generateKeyPairSync,
  },
};
