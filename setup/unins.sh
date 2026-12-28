#!/usr/bin/env bash

set -eu

LINUX="$HOME/Yield-Revealed"
MACOS="$HOME/Applications/Yield-Revealed"


error() {
    printf "\033[31m[ERROR]\033[0m %s\n" "$1" >&2
    exit 1
}

info() {
    printf "\033[33m[INFO]\033[0m %s\n" "$1"
}

success() {
    printf "\033[32m[SUCCESS]\033[0m Application uninstalled.\n"
    exit 0
}


OS="$(uname -s)"
case $OS in
    Darwin)
        UNINS_DIR=$MACOS
        ;;

    Linux)
        UNINS_DIR=$LINUX
        ;;

    *)
        error "Unsupported operating system: $OS"
        ;;
esac


info "Removing application folder..."

if [ -e "$UNINS_DIR" ]; then
    rm -rf "$UNINS_DIR"
else
    error "Application not found at default path ($HOME)."
fi


info "Removing launcher..."

if [ -e "/usr/local/bin/YieldRevealed" ]; then
    sudo rm -f /usr/local/bin/YieldRevealed
else
    error "Launcher not found at default path ($HOME)."
fi


success
