import * as migration_20261226_133758_initial from './20261226_133758_initial'
import * as migration_20261226_140000_auth from './20261226_140000_auth'

export const migrations = [
  {
    up: migration_20261226_133758_initial.up,
    down: migration_20261226_133758_initial.down,
    name: '20261226_133758_initial',
  },
  {
    up: migration_20261226_140000_auth.up,
    down: migration_20261226_140000_auth.down,
    name: '20261226_140000_auth',
  },
]
