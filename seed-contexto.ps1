# Seed script para popular fatos_permanentes com contexto pessoal do Enzo
# Uso: .\seed-contexto.ps1

$ErrorActionPreference = 'Stop'

Write-Host '=== Seed Contexto Enzo ===' -ForegroundColor Cyan

node seed-contexto.js

Write-Host '=== Seed concluído ===' -ForegroundColor Cyan