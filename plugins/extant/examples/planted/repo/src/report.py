import json

import requests
import yaml


def load_targets(path):
    with open(path) as f:
        return yaml.safe_load(f)


def fetch(url):
    return requests.get(url, timeout=5).json()


def dump(data):
    return json.dumps(data, indent=2)
