#!/bin/bash

# 🚀 Script de startup rápido para chat-frontend

echo "🚀 Iniciando Chat Frontend & Backend..."
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir con color
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Verificar Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js no está instalado"
    exit 1
fi

print_success "Node.js $(node --version) detectado"

# Verificar npm
if ! command -v npm &> /dev/null; then
    print_error "npm no está instalado"
    exit 1
fi

print_success "npm $(npm --version) detectado"

# Entrar al directorio del frontend
cd /home/gigpz/chat-frontend || exit 1
print_success "Directorio: /home/gigpz/chat-frontend"

# Verificar si node_modules existe
if [ ! -d "node_modules" ]; then
    print_warning "node_modules no encontrado, instalando..."
    npm install
    print_success "Dependencias instaladas"
fi

# Mostrar instrucciones
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║              🤖 Chat Frontend Setup                   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"
echo ""

print_info "Frontend listo para iniciar"
echo ""

echo -e "${YELLOW}📋 Próximos pasos:${NC}"
echo ""
echo "1️⃣  En una terminal, inicia el backend:"
echo -e "   ${BLUE}cd /home/gigpz/proyectos-python${NC}"
echo -e "   ${BLUE}python fastapi_app_stream.py${NC}"
echo ""
echo "2️⃣  Cuando veas 'Uvicorn running', presiona:"
echo -e "   ${BLUE}npm run dev${NC}"
echo ""
echo "3️⃣  Abre en navegador:"
echo -e "   ${BLUE}http://localhost:3000${NC}"
echo ""

echo -e "${GREEN}¡Listo para chatear! 🎉${NC}"
echo ""

# Comando para iniciar
echo -e "${YELLOW}Ejecuta ahora:${NC}"
echo -e "${BLUE}npm run dev${NC}"
echo ""
