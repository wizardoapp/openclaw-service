#!/bin/bash

# OpenClaw Deployment Script
# Automates deployment to DigitalOcean App Platform
# Usage: ./deploy.sh [service] [action]
# Example: ./deploy.sh api deploy
#          ./deploy.sh web update
#          ./deploy.sh all status

set -e

# Configuration
REGISTRY_NAME="seobinary-openclaw"
GITHUB_REPO="your-username/seobinary-openclaw-service"
GITHUB_BRANCH="main"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
log() {
  echo -e "${BLUE}→${NC} $1"
}

success() {
  echo -e "${GREEN}✓${NC} $1"
}

error() {
  echo -e "${RED}✗${NC} $1"
}

warning() {
  echo -e "${YELLOW}⚠${NC} $1"
}

usage() {
  cat << EOF
OpenClaw Deployment Script

Usage: $0 [service] [action]

Services:
  api      - Backend provisioning API
  web      - Frontend website
  all      - Both API and web
  customer - Customer instance template

Actions:
  deploy   - Create new app from YAML
  update   - Update existing app
  status   - Show deployment status
  logs     - Stream application logs
  restart  - Restart application
  rollback - Rollback to previous version
  scale    - Scale instances
  env      - Manage environment variables

Examples:
  $0 api deploy           # Deploy API app
  $0 web update           # Update web app
  $0 all status           # Show all apps status
  $0 api logs             # Stream API logs
  $0 api env list         # List API environment variables

EOF
}

# Check prerequisites
check_prerequisites() {
  local missing=false

  if ! command -v doctl &> /dev/null; then
    error "doctl CLI not found. Install with: brew install doctl"
    missing=true
  fi

  if ! command -v docker &> /dev/null; then
    error "docker not found. Install Docker from: https://docker.com"
    missing=true
  fi

  if ! command -v git &> /dev/null; then
    error "git not found"
    missing=true
  fi

  if [ "$missing" = true ]; then
    exit 1
  fi

  # Check doctl authentication
  if ! doctl auth list 2>/dev/null | grep -q authenticated; then
    warning "doctl not authenticated. Run: doctl auth init"
    exit 1
  fi

  success "All prerequisites met"
}

# Load environment
load_env() {
  if [ ! -f .env.production ]; then
    error ".env.production not found"
    echo "Copy .env.production.template: cp .env.production.template .env.production"
    exit 1
  fi

  export $(cat .env.production | xargs)
  log "Environment loaded from .env.production"
}

# Get app ID from environment or history
get_app_id() {
  local service=$1
  local app_id=""

  case $service in
    api)
      app_id=$(doctl apps list --format name,id --no-header | grep "openclaw-provisioning-api" | awk '{print $NF}')
      ;;
    web)
      app_id=$(doctl apps list --format name,id --no-header | grep "openclaw-web" | grep -v "openclaw-web-" | awk '{print $NF}')
      ;;
  esac

  if [ -z "$app_id" ]; then
    error "App not found for service: $service"
    log "Available apps:"
    doctl apps list --format name,id --no-header | sed 's/^/  /'
    exit 1
  fi

  echo "$app_id"
}

# Deploy service
deploy_service() {
  local service=$1
  local yaml_file="app-platform-${service}.yaml"

  if [ ! -f "$yaml_file" ]; then
    error "YAML file not found: $yaml_file"
    exit 1
  fi

  log "Creating app from $yaml_file..."

  if ! doctl apps create --spec "$yaml_file"; then
    error "Failed to create app"
    exit 1
  fi

  success "App created! Waiting for deployment..."

  # Wait for initial deployment
  sleep 5

  # Get the newly created app
  local app_id=$(doctl apps list --format name,id --no-header | grep "openclaw-${service}" | tail -1 | awk '{print $NF}')

  if [ -z "$app_id" ]; then
    error "Could not find newly created app"
    exit 1
  fi

  log "App ID: $app_id"
  log "Monitoring deployment..."

  # Monitor deployment
  for i in {1..60}; do
    local status=$(doctl apps get "$app_id" --format status --no-header)
    echo -ne "\r  Status: $status (elapsed: ${i}s)"

    if [ "$status" = "ACTIVE" ]; then
      echo ""
      success "Deployment complete!"
      get_app_status "$app_id"
      return 0
    fi

    sleep 1
  done

  echo ""
  warning "Deployment still in progress. Check status with:"
  echo "  $0 $service status"
}

# Update service
update_service() {
  local service=$1
  local yaml_file="app-platform-${service}.yaml"

  if [ ! -f "$yaml_file" ]; then
    error "YAML file not found: $yaml_file"
    exit 1
  fi

  local app_id=$(get_app_id "$service")

  log "Updating app $app_id from $yaml_file..."

  if ! doctl apps update "$app_id" --spec "$yaml_file"; then
    error "Failed to update app"
    exit 1
  fi

  success "Update triggered"
  log "Monitoring deployment..."

  # Monitor deployment
  for i in {1..120}; do
    local status=$(doctl apps get "$app_id" --format status --no-header)
    echo -ne "\r  Status: $status (elapsed: ${i}s)"

    if [ "$status" = "ACTIVE" ]; then
      echo ""
      success "Deployment complete!"
      return 0
    fi

    sleep 1
  done

  echo ""
  warning "Deployment still in progress. Check status with:"
  echo "  $0 $service status"
}

# Get status
get_status() {
  local service=$1

  if [ "$service" = "all" ]; then
    log "All applications:"
    doctl apps list --format name,status,created_at --no-header | sed 's/^/  /'
    return 0
  fi

  local app_id=$(get_app_id "$service")
  get_app_status "$app_id"
}

# Get app status helper
get_app_status() {
  local app_id=$1

  local app=$(doctl apps get "$app_id")
  echo "$app"

  local url=$(doctl apps get "$app_id" --format live_url --no-header)
  log "Live URL: $url"
}

# Stream logs
stream_logs() {
  local service=$1
  local app_id=$(get_app_id "$service")

  log "Streaming logs for $service (App ID: $app_id)"
  log "Press Ctrl+C to stop"
  echo ""

  doctl apps logs "$app_id" --follow
}

# Restart service
restart_service() {
  local service=$1
  local app_id=$(get_app_id "$service")

  log "Restarting $service..."

  doctl apps update "$app_id" --spec "app-platform-${service}.yaml"

  success "Restart triggered"
}

# Rollback service
rollback_service() {
  local service=$1
  local app_id=$(get_app_id "$service")

  log "Showing deployment history for $service:"
  doctl apps list-deployments "$app_id" --format id,status,created_at --no-header | head -10 | sed 's/^/  /'

  warning "To rollback, run:"
  echo "  doctl apps create-deployment $app_id --source-type github_source_spec --source-ref <COMMIT_HASH>"
}

# Scale service
scale_service() {
  local service=$1
  local yaml_file="app-platform-${service}.yaml"

  warning "Manual scaling required. Edit YAML file:"
  echo "  vim $yaml_file"
  echo ""
  echo "  Find and update:"
  echo "    instance_count: 3    # Change this number"
  echo "    instance_size_slug: professional-xs  # Or change this"
  echo ""
  echo "Then deploy:"
  echo "  $0 $service update"
}

# Manage environment variables
manage_env() {
  local service=$1
  local action=$2
  local app_id=$(get_app_id "$service")

  case $action in
    list)
      log "Environment variables for $service:"
      doctl apps get "$app_id" --format envs --no-header | tr ',' '\n' | sed 's/^/  /'
      ;;
    set)
      if [ $# -lt 4 ]; then
        error "Usage: $0 $service env set KEY=VALUE"
        exit 1
      fi
      local env_var="$4"
      log "Setting environment variable: $env_var"
      doctl apps update "$app_id" --envs "$env_var"
      success "Environment variable set"
      ;;
    *)
      error "Unknown env action: $action"
      echo "Usage: $0 $service env [list|set KEY=VALUE]"
      exit 1
      ;;
  esac
}

# Main execution
main() {
  if [ $# -eq 0 ]; then
    usage
    exit 0
  fi

  check_prerequisites
  load_env

  local service=$1
  local action=${2:-status}

  case $service in
    api|web|customer)
      case $action in
        deploy)
          deploy_service "$service"
          ;;
        update)
          update_service "$service"
          ;;
        status)
          get_status "$service"
          ;;
        logs)
          stream_logs "$service"
          ;;
        restart)
          restart_service "$service"
          ;;
        rollback)
          rollback_service "$service"
          ;;
        scale)
          scale_service "$service"
          ;;
        env)
          manage_env "$service" "${3:-list}" "$@"
          ;;
        *)
          error "Unknown action: $action"
          usage
          exit 1
          ;;
      esac
      ;;
    all)
      case $action in
        status)
          get_status "all"
          ;;
        logs)
          error "Cannot stream logs for 'all'. Specify service: api or web"
          exit 1
          ;;
        *)
          error "Unknown action for 'all': $action"
          echo "Available actions: status"
          exit 1
          ;;
      esac
      ;;
    *)
      error "Unknown service: $service"
      usage
      exit 1
      ;;
  esac
}

# Run main function
main "$@"
