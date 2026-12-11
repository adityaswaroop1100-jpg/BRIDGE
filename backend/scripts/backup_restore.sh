#!/usr/bin/env bash
set -euo pipefail

# PostgreSQL backup and restore helper for BRIDGE (staging/production)
# Usage:
#   DATABASE_URL=postgresql://... ./backup_restore.sh backup backups/bridge.dump
#   DATABASE_URL=postgresql://... ./backup_restore.sh restore backups/bridge.dump

MODE="${1:-}"
TARGET_FILE="${2:-bridge_backup.dump}"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: Set DATABASE_URL (PostgreSQL connection string) before running."
  exit 1
fi

case "$MODE" in
  backup)
    mkdir -p "$(dirname "$TARGET_FILE")"
    pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" --file="$TARGET_FILE"
    echo "Backup written to $TARGET_FILE"
    ;;
  restore)
    pg_restore --clean --if-exists --no-owner --no-acl --dbname="$DATABASE_URL" "$TARGET_FILE"
    echo "Restored database from $TARGET_FILE"
    ;;
  *)
    echo "Usage: $0 {backup|restore} <file>"
    exit 2
    ;;
esac
