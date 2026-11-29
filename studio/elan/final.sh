#!/bin/bash
cd /home/claude/elan-art
python3 watch.py vite night night 100 64 f-night.png > f-night.log 2>&1
python3 watch.py effort day macro 100 64 f-macro.png > f-macro.log 2>&1
python3 watch.py recup day rest 100 64 f-rest.png > f-rest.log 2>&1
echo done > f-done
