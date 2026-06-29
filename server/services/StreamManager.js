const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');

class StreamManager {
  constructor() {
    this.streams = new Map();
    this.ffmpegPath = this._findFfmpeg();
  }

  _findFfmpeg() {
    try {
      execSync('ffmpeg -version', { stdio: 'ignore' });
      return 'ffmpeg';
    } catch (e) {
      const home = os.homedir();
      const commonPaths = [];

      try {
        const ffmpegRoot = 'C:\\ffmpeg';
        if (fs.existsSync(ffmpegRoot)) {
          const dirs = fs.readdirSync(ffmpegRoot);
          for (const dir of dirs) {
            const binPath = path.join(ffmpegRoot, dir, 'bin', 'ffmpeg.exe');
            commonPaths.push(binPath);
          }
        }
      } catch (e) {}

      commonPaths.push(
        'C:\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\ProgramData\\chocolatey\\bin\\ffmpeg.exe',
        path.join(home, '.vscode', 'extensions', 'video-binaries', 'ffmpeg.exe'),
      );

      for (const p of commonPaths) {
        if (fs.existsSync(p)) {
          console.log(`[StreamManager] Found ffmpeg at: ${p}`);
          return p;
        }
      }

      console.warn('[StreamManager] ffmpeg not found.');
      return null;
    }
  }

  startStream(cameraId, inputUrl, httpPort) {
    if (!this.ffmpegPath) {
      throw new Error('ffmpeg is not installed');
    }

    if (this.streams.has(cameraId)) {
      return this.streams.get(cameraId);
    }

    const isRtsp = inputUrl.startsWith('rtsp://');
    const inputArgs = isRtsp
      ? ['-rtsp_transport', 'tcp', '-i', inputUrl]
      : ['-i', inputUrl];

    const ffmpeg = spawn(this.ffmpegPath, [
      ...inputArgs,
      '-f', 'mjpeg',
      '-q:v', '3',
      '-r', '30',
      '-s', '1280x720',
      '-an',
      '-'
    ]);

    const clients = new Set();

    const server = http.createServer((req, res) => {
      if (req.url === '/stream') {
        res.writeHead(200, {
          'Content-Type': 'multipart/x-mixed-replace; boundary=frame',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
        });
        clients.add(res);
        req.on('close', () => clients.delete(res));
      } else {
        res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
        res.end('Stream server running');
      }
    });

    server.listen(httpPort, () => {
      console.log(`[Camera ${cameraId}] MJPEG server on http://localhost:${httpPort}/stream`);
    });

    let buffer = Buffer.alloc(0);
    const SOI = Buffer.from([0xff, 0xd8]);
    const EOI = Buffer.from([0xff, 0xd9]);

    ffmpeg.stdout.on('data', (data) => {
      buffer = Buffer.concat([buffer, data]);

      let startIdx = buffer.indexOf(SOI);
      while (startIdx !== -1) {
        const endIdx = buffer.indexOf(EOI, startIdx + 2);
        if (endIdx === -1) break;

        const frame = buffer.subarray(startIdx, endIdx + 2);
        buffer = buffer.subarray(endIdx + 2);

        const header = `--frame\r\nContent-Type: image/jpeg\r\nContent-Length: ${frame.length}\r\n\r\n`;
        for (const client of clients) {
          try {
            client.write(header);
            client.write(frame);
            client.write('\r\n');
          } catch (e) {
            clients.delete(client);
          }
        }

        startIdx = buffer.indexOf(SOI);
      }

      if (buffer.length > 1024 * 1024) {
        buffer = Buffer.alloc(0);
      }
    });

    ffmpeg.on('error', (err) => {
      console.error(`[Camera ${cameraId}] ffmpeg error:`, err.message);
      this.stopStream(cameraId);
    });

    ffmpeg.stderr.on('data', (data) => {
      const msg = data.toString();
      if (msg.includes('Error') || msg.includes('error')) {
        console.error(`[Camera ${cameraId}] ffmpeg:`, msg.trim());
      }
    });

    ffmpeg.on('close', (code) => {
      console.log(`[Camera ${cameraId}] ffmpeg exited with code ${code}`);
      this.stopStream(cameraId);
    });

    const streamInfo = { server, ffmpeg, httpPort, inputUrl, cameraId, clients };
    this.streams.set(cameraId, streamInfo);
    console.log(`[Camera ${cameraId}] Stream started`);
    return streamInfo;
  }

  startTestStream(cameraId, httpPort) {
    if (!this.ffmpegPath) {
      throw new Error('ffmpeg is not installed');
    }

    if (this.streams.has(cameraId)) {
      return this.streams.get(cameraId);
    }

    const ffmpeg = spawn(this.ffmpegPath, [
      '-re',
      '-f', 'lavfi',
      '-i', 'testsrc=size=640x480:rate=15',
      '-f', 'mjpeg',
      '-q:v', '5',
      '-'
    ]);

    const clients = new Set();

    const server = http.createServer((req, res) => {
      if (req.url === '/stream') {
        res.writeHead(200, {
          'Content-Type': 'multipart/x-mixed-replace; boundary=frame',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
        });
        clients.add(res);
        req.on('close', () => clients.delete(res));
      } else {
        res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
        res.end('Test stream running');
      }
    });

    server.listen(httpPort, () => {
      console.log(`[Camera ${cameraId}] Test MJPEG on http://localhost:${httpPort}/stream`);
    });

    let buffer = Buffer.alloc(0);
    const SOI = Buffer.from([0xff, 0xd8]);
    const EOI = Buffer.from([0xff, 0xd9]);

    ffmpeg.stdout.on('data', (data) => {
      buffer = Buffer.concat([buffer, data]);

      let startIdx = buffer.indexOf(SOI);
      while (startIdx !== -1) {
        const endIdx = buffer.indexOf(EOI, startIdx + 2);
        if (endIdx === -1) break;

        const frame = buffer.subarray(startIdx, endIdx + 2);
        buffer = buffer.subarray(endIdx + 2);

        const header = `--frame\r\nContent-Type: image/jpeg\r\nContent-Length: ${frame.length}\r\n\r\n`;
        for (const client of clients) {
          try {
            client.write(header);
            client.write(frame);
            client.write('\r\n');
          } catch (e) {
            clients.delete(client);
          }
        }

        startIdx = buffer.indexOf(SOI);
      }
    });

    ffmpeg.on('error', (err) => {
      console.error(`[Camera ${cameraId}] test error:`, err.message);
      this.stopStream(cameraId);
    });

    ffmpeg.stderr.on('data', () => {});

    ffmpeg.on('close', (code) => {
      console.log(`[Camera ${cameraId}] test stream exited with code ${code}`);
      this.stopStream(cameraId);
    });

    const streamInfo = { server, ffmpeg, httpPort, inputUrl: 'testsrc', cameraId, clients };
    this.streams.set(cameraId, streamInfo);
    console.log(`[Camera ${cameraId}] Test stream started`);
    return streamInfo;
  }

  stopStream(cameraId) {
    const stream = this.streams.get(cameraId);
    if (!stream) return;

    try { stream.ffmpeg.kill('SIGTERM'); } catch (e) {}
    try {
      if (stream.clients) {
        stream.clients.forEach((client) => { try { client.end(); } catch (e) {} });
      }
      stream.server.close();
    } catch (e) {}

    this.streams.delete(cameraId);
    console.log(`[Camera ${cameraId}] Stream stopped`);
  }

  stopAll() {
    for (const [cameraId] of this.streams) {
      this.stopStream(cameraId);
    }
  }

  getActiveStreams() {
    const active = [];
    for (const [cameraId, stream] of this.streams) {
      active.push({ cameraId, httpPort: stream.httpPort, inputUrl: stream.inputUrl });
    }
    return active;
  }

  isStreaming(cameraId) {
    return this.streams.has(cameraId);
  }
}

module.exports = new StreamManager();
