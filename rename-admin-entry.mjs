import { renameSync, existsSync } from 'node:fs'

if (!existsSync('dist-admin/admin.html')) {
  throw new Error('dist-admin/admin.html was not generated')
}

renameSync('dist-admin/admin.html', 'dist-admin/index.html')
console.log('Admin entry renamed to index.html')
