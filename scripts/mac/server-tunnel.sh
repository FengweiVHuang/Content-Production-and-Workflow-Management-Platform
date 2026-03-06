#!/bin/bash

# Change to the directory where the script is located
cd "$(dirname "$0")"

# Resolve project .env path
ENV_FILE_PATH="../../.env"

# Read destination port from .env if present
destination_port="$(grep -E '^PORT=' "$ENV_FILE_PATH" 2>/dev/null | tail -n 1 | cut -d'=' -f2- | tr -d '[:space:]')"

# Derive CWL from ORACLE_USER=ora_<cwl>
oracle_user="$(grep -E '^ORACLE_USER=' "$ENV_FILE_PATH" 2>/dev/null | tail -n 1 | cut -d'=' -f2- | tr -d '[:space:]')"
if [[ "$oracle_user" == ora_* ]]; then
    cwl_name="${oracle_user#ora_}"
fi

# Fallback to interactive prompt if PORT is missing
if [[ -z "$destination_port" ]]; then
    read -p "Enter your remote Node starting port number: " destination_port
fi

# Validate port
if ! [[ "$destination_port" =~ ^[0-9]+$ ]] || [ "$destination_port" -lt 1 ] || [ "$destination_port" -gt 65535 ]; then
    echo "Invalid destination port: $destination_port"
    exit 1
fi

# Define a range
START=55001
END=60000

# Check if the provided port is free
if ! lsof -Pi :$destination_port -sTCP:LISTEN -t >/dev/null ; then
    echo "Local port $destination_port is available."
    chosen_port=$destination_port
else
    # If not free, find a port in the range 50000-60000
    for port in $(seq $START $END); do
        if ! lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
            echo "Local port $port is available."
            chosen_port=$port
            break
        fi
    done
fi

# No port is found in the range
if [[ -z "$chosen_port" ]]; then
    echo "No free port found in range $START-$END."
    exit 1
fi

echo "--------------------------------------------------------------------------"
echo "        You will be able to access your application at: "
echo "        http://localhost:$chosen_port"
echo "        after completing the steps below..."
echo "--------------------------------------------------------------------------"


echo "Building SSH tunnel using port $chosen_port..."

if [[ -z "$cwl_name" ]]; then
    read -p "Enter your CWL name: " cwl_name
fi

# Build the SSH tunnel
exec ssh -L $chosen_port:localhost:$destination_port $cwl_name@remote.students.cs.ubc.ca
