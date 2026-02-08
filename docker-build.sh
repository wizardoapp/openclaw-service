#!/bin/bash

# Docker Build and Push Script for OpenClaw Service
# Usage: ./docker-build.sh [options]
# Options:
#   --skip-test   Skip local test run
#   --skip-push   Build only, don't push to registry
#   --tag TAG     Custom tag (default: latest)

set -e  # Exit on error

# Configuration
REGISTRY="registry.digitalocean.com"
REGISTRY_NAME="seobinary-openclaw"
IMAGE_NAME="openclaw"
TAG="${TAG:-latest}"
SKIP_TEST=false
SKIP_PUSH=false

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --skip-test)
      SKIP_TEST=true
      shift
      ;;
    --skip-push)
      SKIP_PUSH=true
      shift
      ;;
    --tag)
      TAG="$2"
      shift 2
      ;;
    *)
      echo "Unknown option: $1"
      exit 1
      ;;
  esac
done

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "======================================"
echo "OpenClaw Docker Build & Push"
echo "======================================"
echo ""
echo "Configuration:"
echo "  Registry: $REGISTRY/$REGISTRY_NAME"
echo "  Image: $IMAGE_NAME:$TAG"
echo "  Skip Test: $SKIP_TEST"
echo "  Skip Push: $SKIP_PUSH"
echo ""

# Step 1: Build image
echo "Step 1: Building Docker image..."
docker build -t "$IMAGE_NAME:$TAG" "$SCRIPT_DIR"
docker tag "$IMAGE_NAME:$TAG" "$REGISTRY/$REGISTRY_NAME/$IMAGE_NAME:$TAG"
echo "✓ Image built successfully"
echo ""

# Step 2: Test locally (optional)
if [ "$SKIP_TEST" = false ]; then
  echo "Step 2: Testing image locally..."

  # Check if image runs
  echo "  Starting test container..."
  CONTAINER_ID=$(docker run -d \
    --name openclaw-test \
    -e ANTHROPIC_API_KEY=test-key \
    -e TELEGRAM_BOT_TOKEN=test-token \
    -p 18789:18789 \
    "$IMAGE_NAME:$TAG")

  echo "  Container ID: $CONTAINER_ID"
  echo "  Waiting 5 seconds for startup..."
  sleep 5

  # Test health endpoint
  echo "  Testing health endpoint..."
  if curl -s http://localhost:18789/health > /dev/null 2>&1; then
    echo "  ✓ Health check passed"
  else
    echo "  ✗ Health check failed"
    docker logs $CONTAINER_ID
    docker stop $CONTAINER_ID
    docker rm $CONTAINER_ID
    exit 1
  fi

  # Cleanup
  echo "  Stopping test container..."
  docker stop $CONTAINER_ID
  docker rm $CONTAINER_ID
  echo "✓ Local test passed"
  echo ""
fi

# Step 3: Push to registry (optional)
if [ "$SKIP_PUSH" = false ]; then
  echo "Step 3: Authenticating with DigitalOcean registry..."

  # Check if authenticated
  if ! docker info 2>&1 | grep -q "Registries:"; then
    echo "  Authenticating with doctl..."
    doctl registry login
  fi

  echo "✓ Authenticated"
  echo ""

  echo "Step 4: Pushing image to registry..."
  echo "  This may take 2-5 minutes depending on image size..."
  docker push "$REGISTRY/$REGISTRY_NAME/$IMAGE_NAME:$TAG"
  echo "✓ Image pushed successfully"
  echo ""

  echo "Step 5: Verifying pushed image..."
  doctl registry repository list-tags seobinary-openclaw openclaw
  echo "✓ Verification complete"
  echo ""
fi

echo "======================================"
echo "Build complete!"
echo "======================================"
echo ""
echo "Next steps:"
echo "1. Verify image in registry:"
echo "   doctl registry repository list-tags seobinary-openclaw openclaw"
echo ""
echo "2. Deploy to App Platform:"
echo "   doctl apps update <APP_ID> --spec app-platform-customer.yaml"
echo ""
echo "3. Test customer instance:"
echo "   curl https://customer-<ID>.yourdomain.com/health"
echo ""
