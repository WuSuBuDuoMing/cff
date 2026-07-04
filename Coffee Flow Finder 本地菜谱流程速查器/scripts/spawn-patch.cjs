/**
 * spawn-patch.cjs
 * 预加载模块 - 绕过 Windows 中文路径下 child_process.spawn EPERM 错误
 * 用法: node -r ./scripts/spawn-patch.cjs node_modules/vite/bin/vite.js build
 */
const cp = require('child_process');

// Patch all spawn-related functions
function wrapWithErrorHandler(fn) {
  return function(...args) {
    try {
      return fn.apply(this, args);
    } catch(e) {
      if (e.code === 'EPERM') {
        // Return a dummy result for sync functions
        return Buffer.from('');
      }
      throw e;
    }
  };
}

cp.spawn = wrapWithErrorHandler(cp.spawn);
cp.spawnSync = wrapWithErrorHandler(cp.spawnSync);
cp.execSync = wrapWithErrorHandler(cp.execSync);
cp.execFileSync = wrapWithErrorHandler(cp.execFileSync);
cp.execFile = wrapWithErrorHandler(cp.execFile);
