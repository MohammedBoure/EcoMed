"""
utils/pdf_generator.py
----------------------
توليد وثائق الـ PDF الرسمية (شهادات الإتلاف، استمارات BSD، الفواتير)
متوافقة مع متطلبات وزارتي البيئة والصحة.
"""

import io
from typing import Dict, Any
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
import qrcode


def generate_certificate_pdf(cert_data: Dict[str, Any]) -> bytes:
    """
    توليد ملف PDF لشهادة الإتلاف والحرق الرسمية.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36,
    )
    story = []
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "CertTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#0f5132"),
        alignment=1,
    )
    subtitle_style = ParagraphStyle(
        "CertSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=11,
        leading=14,
        textColor=colors.HexColor("#4b5563"),
        alignment=1,
    )
    body_style = ParagraphStyle(
        "CertBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#1f2937"),
    )
    bold_style = ParagraphStyle(
        "CertBold",
        parent=body_style,
        fontName="Helvetica-Bold",
    )

    # الرأسية
    story.append(Paragraph("RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE", subtitle_style))
    story.append(Paragraph("MINISTÈRE DE L'ENVIRONNEMENT ET DES ÉNERGIES RENOUVELABLES", subtitle_style))
    story.append(Spacer(1, 10))
    story.append(Paragraph("CERTIFICAT D'INCINÉRATION ET DE DESTRUCTION", title_style))
    story.append(Paragraph(f"Certificat N°: <b>{cert_data.get('certificate_number', 'CERT-2026')}</b>", subtitle_style))
    story.append(Spacer(1, 15))

    # بيانات المنشأة والعميل
    data_table = [
        [
            Paragraph("<b>Établissement Émetteur:</b>", bold_style),
            Paragraph(f"{cert_data.get('facility_name', 'Clinique / Laboratoire')}<br/>Code: {cert_data.get('client_code', 'CLI-0000')}<br/>Ville: {cert_data.get('facility_city', 'Jijel')}", body_style),
        ],
        [
            Paragraph("<b>Centre de Traitement:</b>", bold_style),
            Paragraph("Centre de Traitement et d'Incinération des Déchets Médicaux - Jijel<br/>Agrément Ministériel: DEC-ENV-2024-18-0994", body_style),
        ],
        [
            Paragraph("<b>Bordereau de Suivi (BSD):</b>", bold_style),
            Paragraph(f"N°: {cert_data.get('bsd_number', 'BSD-2026')}<br/>Date de Collecte: {str(cert_data.get('pickup_datetime', ''))[:10]}", body_style),
        ],
        [
            Paragraph("<b>Lot d'Incinération:</b>", bold_style),
            Paragraph(f"Lot N°: {cert_data.get('batch_number', 'INC-2026')}<br/>Température Post-Combustion: {cert_data.get('secondary_chamber_avg_temp', 1220.0)} °C", body_style),
        ],
        [
            Paragraph("<b>Poids Total Incinéré:</b>", bold_style),
            Paragraph(f"<b>{cert_data.get('total_weight_kg', 0.0)} KG</b> ({cert_data.get('waste_type_name_fr', 'DASRI / Déchets Médicaux')})", bold_style),
        ],
        [
            Paragraph("<b>Date de Délivrance:</b>", bold_style),
            Paragraph(f"{str(cert_data.get('issue_date', ''))[:10]}", body_style),
        ],
    ]

    t = Table(data_table, colWidths=[160, 340])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
        ("GRID", (0, 0), (-1, -1), 1, colors.HexColor("#e2e8f0")),
        ("PADDING", (0, 0), (-1, -1), 8),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    story.append(t)
    story.append(Spacer(1, 15))

    # رمز الـ QR والتحقق
    qr_payload = cert_data.get("qr_code_payload", "https://ecomed-dz.com")
    qr = qrcode.QRCode(box_size=4, border=1)
    qr.add_data(qr_payload)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="#0f5132", back_color="white")
    
    qr_buf = io.BytesIO()
    qr_img.save(qr_buf, format="PNG")
    qr_buf.seek(0)

    qr_reportlab_img = Image(qr_buf, width=80, height=80)

    verification_text = Paragraph(
        f"<b>VÉRIFICATION LÉGALE PAR QR CODE:</b><br/>"
        f"Ce certificat est infalsifiable et enregistré sur la plateforme centrale EcoMed.<br/>"
        f"Token de vérification: <font size='7'>{cert_data.get('verification_token', '')[:32]}...</font><br/>"
        f"<i>Scannez le QR Code pour vérifier l'authenticité auprès de l'inspection de l'environnement.</i>",
        body_style,
    )

    qr_table = Table([[qr_reportlab_img, verification_text]], colWidths=[90, 410])
    qr_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#ecfdf5")),
        ("BOX", (0, 0), (-1, -1), 1, colors.HexColor("#10b981")),
        ("PADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(qr_table)
    story.append(Spacer(1, 20))

    # التوقيع والختم
    sign_table = [
        [
            Paragraph("<b>Le Responsable Technique & Environnement</b><br/><br/><br/>[Cachet & Signature Électronique]", body_style),
            Paragraph("<b>Le Directeur du Centre d'Incinération</b><br/><br/><br/>[Visa de Conformité Réglementaire]", body_style),
        ]
    ]
    st = Table(sign_table, colWidths=[250, 250])
    st.setStyle(TableStyle([
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(st)

    doc.build(story)
    buffer.seek(0)
    return buffer.getvalue()
