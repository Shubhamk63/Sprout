#!/bin/bash
cd "$(dirname "$0")" || exit 1
node deploy.mjs
read -r -p "Press Return to close."
