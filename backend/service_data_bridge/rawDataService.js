const MAX_RAW_RECORDS = 15;

let rawDataBuffer = [];

function addRawData(payload) {
  rawDataBuffer.push({
    ...payload,
    receivedAt: new Date().toISOString(),
  });

  if (rawDataBuffer.length > MAX_RAW_RECORDS) {
    rawDataBuffer.shift();
  }

  return rawDataBuffer;
}

module.exports = {
  addRawData,
};
