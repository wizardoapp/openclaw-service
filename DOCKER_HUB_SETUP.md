# Using Docker Hub Image (alpine/openclaw)

You're using the **alpine/openclaw** image from Docker Hub instead of building your own. This is simpler and faster!

## What Changed

**Old Setup:**
- Build Docker image locally
- Push to DigitalOcean Container Registry
- Reference from your registry

**New Setup:**
- Use public Docker Hub image directly
- DigitalOcean App Platform pulls it automatically
- No build step needed!

## Benefits

✅ **Simpler**: No Docker build process
✅ **Faster**: Deployment is quicker
✅ **Maintained**: Image updates come from alpine/openclaw maintainers
✅ **Public**: Works with public registries (no auth needed)

## Files Updated

- ✅ `app-platform-customer.yaml` - Now references `alpine/openclaw:latest`
- ✅ You can skip running `docker-build.sh`

## Deployment Now Works Like This

### Before (with custom image)
```
Local Build → Push to DO Registry → Deploy → Run
```

### Now (with Docker Hub)
```
Deploy → DigitalOcean pulls from Docker Hub → Run
```

**Result: Faster deployment!**

## How to Use

### Option 1: Local Testing (Still Using Docker Hub)

Test if the Docker Hub image works:

```bash
docker pull alpine/openclaw:latest
docker run -d \
  -e ANTHROPIC_API_KEY=test \
  -e TELEGRAM_BOT_TOKEN=test \
  -p 18789:18789 \
  alpine/openclaw:latest

# Test it
curl http://localhost:18789/health

# Stop it
docker stop <CONTAINER_ID>
```

### Option 2: Direct Deployment to DigitalOcean

Skip all local testing and go straight to production:

```bash
# 1. Deploy backend API (no changes needed)
doctl apps create --spec app-platform-api.yaml

# 2. Deploy frontend (no changes needed)
doctl apps create --spec app-platform-web.yaml

# 3. Test
./health-check.sh
```

### Option 3: Provision First Customer

When a customer signs up:

```bash
# The provisioning API automatically deploys their instance using:
# alpine/openclaw:latest from Docker Hub
```

## Important Considerations

### ✅ What Works
- App Platform can access public Docker Hub images
- Alpine/openclaw image is public and accessible
- No credentials needed
- No registry authentication required

### ⚠️ Potential Issues

**Issue 1: Image Updated Without Warning**
- If alpine/openclaw releases a new version, you automatically get it
- Solution: Pin to specific version:
  ```yaml
  image: alpine/openclaw:v1.0.0  # Instead of :latest
  ```

**Issue 2: Rate Limiting from Docker Hub**
- Docker Hub has rate limits: 100 pulls per 6 hours (unauthenticated)
- With 2-3 customers, you should be fine
- Solution if needed: Push to your own registry later

**Issue 3: Image Not Available**
- If Docker Hub is down, deployments fail
- Solution: Always have your own copy in DO Registry as backup

## How to Switch Back to Your Own Registry

If you need to switch back later:

```bash
# 1. Pull the Docker Hub image
docker pull alpine/openclaw:latest

# 2. Tag it for DO Registry
docker tag alpine/openclaw:latest registry.digitalocean.com/seobinary-openclaw/openclaw:latest

# 3. Push to DO Registry
docker push registry.digitalocean.com/seobinary-openclaw/openclaw:latest

# 4. Update app-platform-customer.yaml
# Change: image: alpine/openclaw:latest
# To:
#   image:
#     registry_type: DOCR
#     registry: seobinary-openclaw
#     repository: openclaw
#     tag: latest
```

## Deployment Steps (No Changes Needed!)

Everything else stays the same. Your deployment now is:

```bash
# 1. Configure environment
cp .env.production.template .env.production
# Edit with your credentials

# 2. Deploy Backend API
./deploy.sh api deploy

# 3. Deploy Frontend
./deploy.sh web deploy

# 4. Verify
./health-check.sh
```

**Skip Step**: `./docker-build.sh` - Not needed anymore!

## FAQ

**Q: Will the image be updated without my knowledge?**
A: Yes, if you use `:latest`. Pin to a version tag to prevent this: `alpine/openclaw:v1.0.0`

**Q: Can I modify the image?**
A: Not directly, but you can build your own from the alpine/openclaw source.

**Q: What if Docker Hub goes down?**
A: Deployments will fail. For production, consider pushing to your own registry as backup.

**Q: Is this secure?**
A: Yes! Public Docker Hub images are fine for this use case. Credentials are in environment variables, not in the image.

**Q: How do I pin to a specific version?**

Change in `app-platform-customer.yaml`:
```yaml
# Current (always latest)
image: alpine/openclaw:latest

# Pinned version (recommended for production)
image: alpine/openclaw:v1.2.3
```

Check available versions at: https://hub.docker.com/r/alpine/openclaw/tags

## Summary

✅ **Setup**: Simpler - just use the public image
✅ **Deployment**: Faster - DigitalOcean pulls directly
✅ **Maintenance**: Easier - image maintainer handles updates
✅ **Production**: Ready - works great for MVP/early scale

**Your deployment is now ready to go!** 🚀

Next step: Run `./deploy.sh api deploy` to start deploying!
