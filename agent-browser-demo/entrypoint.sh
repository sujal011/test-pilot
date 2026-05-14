#!/bin/sh

set -e

# Enable streaming on the desired port.
# If it's already enabled, we ignore the error.
echo "Enabling streaming on port 9224..."
agent-browser stream enable --port 9224 || true

# Keep the container running in the foreground.
# Since the agent-browser daemon runs in the background of the same container,
# it will remain active as long as this process is alive.
echo "Agent Browser container is ready."
echo "Connect to WebSocket stream at ws://localhost:9224"
tail -f /dev/null
