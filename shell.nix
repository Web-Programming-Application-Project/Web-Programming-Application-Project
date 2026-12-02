{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  packages = with pkgs; [ nodejs postgresql ];

  shellHook = ''
    # Simppeli shelli nixille, ottaa envistä variablet ja setuppaa postgressin. 
    env_get() { grep -hs "^$1=" .env .env.example | head -n1 | cut -d= -f2-; }

    export PGDATA="$PWD/.pgdata"
    export PGCONNECT_TIMEOUT=10
    export DB_USER="$(env_get DB_USER)"
    export DB_PASSWORD="$(env_get DB_PASSWORD)"
    export DB_NAME="$(env_get DB_NAME)"
    export DB_PORT="$(env_get DB_PORT)"
    export DB_HOST=localhost
    export PGPASSWORD="$DB_PASSWORD"

    pg_start() {
      pg_ctl -t 15 -w -l "$PGDATA/log" \
        -o "-p $DB_PORT -c listen_addresses=localhost -c unix_socket_directories=" \
        start >/dev/null
    }

    if [ ! -d "$PGDATA" ]; then
      initdb -U "$DB_USER" --pwfile=<(echo "$DB_PASSWORD") --auth=md5 >/dev/null
      pg_start
      createdb -h localhost -p "$DB_PORT" -U "$DB_USER" "$DB_NAME"
      PGOPTIONS='-c client_min_messages=warning' psql -q -h localhost -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f api/init.sql >/dev/null
    else
      pg_start
    fi

    # Runnaa apin ja webin samalla.
    dev() (
      trap 'kill 0' EXIT
      npm run dev:api </dev/null &
      npm run dev:web </dev/null &
      wait
    )

    trap 'pg_ctl -t 15 -m fast stop >/dev/null' EXIT
  '';
}
