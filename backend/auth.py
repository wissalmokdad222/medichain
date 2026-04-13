from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from eth_account.messages import encode_defunct
from eth_account import Account

# Secret key to encode the JWT token
SECRET_KEY = "super-secret-medichain-key-for-demo"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


def verify_web3_signature(address: str, signature: str, message: str) -> bool:
    """Verify that the signature was signed by the given wallet address."""
    try:
        msg = encode_defunct(text=message)
        recovered_address = Account.recover_message(msg, signature=signature)
        return recovered_address.lower() == address.lower()
    except Exception as e:
        print(f"Signature verification error: {e}")
        return False


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt
