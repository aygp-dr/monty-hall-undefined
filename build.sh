#!/bin/bash
wasm-pack build --target web --out-dir pkg
echo "WASM build complete. Open simulator.html in a browser to run."