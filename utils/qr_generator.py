"""
utils/qr_generator.py
---------------------
توليد رموز الاستجابة السريعة (QR Code) وتشفيرها بصيغة Base64 Data URL
لتسهيل عرضها المباشر في واجهات React وتضمينها في شهادات الـ PDF.
"""

import io
import base64
import qrcode
from qrcode.image.pil import PilImage


def generate_qr_base64(data: str, box_size: int = 8, border: int = 2) -> str:
    """
    توليد صورة رمز QR وتحويلها إلى Base64 Data URL.
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=box_size,
        border=border,
    )
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color="#0F5132", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    b64_str = base64.b64encode(buffer.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{b64_str}"
