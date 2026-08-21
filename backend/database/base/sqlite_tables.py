"""
database/base/sqlite_tables.py
------------------------------
تعريفات جداول وبيانات SQLite المخصصة للتشغيل التلقائي والخفيف لمنظومة معالجة النفايات الطبية.
"""

SQLITE_TABLES_DDL = [
    """
    CREATE TABLE IF NOT EXISTS AppMetadata (
        meta_key TEXT PRIMARY KEY,
        meta_value TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS WasteTypes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        name_ar TEXT NOT NULL,
        name_fr TEXT NOT NULL,
        name_en TEXT,
        hazard_level TEXT NOT NULL DEFAULT 'MEDIUM',
        base_rate_per_kg REAL NOT NULL DEFAULT 150.00,
        requires_special_handling INTEGER DEFAULT 0,
        un_code TEXT DEFAULT 'UN 3291',
        recommended_container TEXT DEFAULT 'Boîte Jaune Rigide DASRI',
        description TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS PricingPlans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        name_ar TEXT NOT NULL,
        name_fr TEXT NOT NULL,
        billing_frequency TEXT NOT NULL DEFAULT 'PER_PICKUP',
        min_monthly_fee REAL DEFAULT 0.00,
        included_kg_per_month REAL DEFAULT 0.00,
        extra_kg_rate REAL DEFAULT 150.00,
        description TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS Vehicles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plate_number TEXT UNIQUE NOT NULL,
        make_model TEXT NOT NULL,
        capacity_kg REAL NOT NULL DEFAULT 1500.00,
        permit_number TEXT,
        is_refrigerated INTEGER DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'AVAILABLE',
        current_gps_lat REAL,
        current_gps_lng REAL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS Users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        phone TEXT,
        role TEXT NOT NULL DEFAULT 'ClientUser',
        client_id INTEGER DEFAULT NULL,
        is_active INTEGER DEFAULT 1,
        permissions TEXT DEFAULT NULL,
        last_login TIMESTAMP DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS Clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_code TEXT UNIQUE NOT NULL,
        facility_name TEXT NOT NULL,
        facility_type TEXT NOT NULL DEFAULT 'CLINIC',
        director_name TEXT,
        license_number TEXT,
        phone TEXT NOT NULL,
        email TEXT,
        address TEXT NOT NULL,
        city TEXT NOT NULL DEFAULT 'Jijel',
        state_wilaya TEXT NOT NULL DEFAULT 'Jijel',
        postal_code TEXT,
        gps_lat REAL,
        gps_lng REAL,
        tax_id_nif TEXT,
        commercial_reg_rc TEXT,
        article_imposition_ai TEXT,
        account_balance REAL NOT NULL DEFAULT 0.00,
        is_active INTEGER DEFAULT 1,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS Conventions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        convention_number TEXT UNIQUE NOT NULL,
        client_id INTEGER NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        pricing_plan_id INTEGER DEFAULT NULL,
        fixed_annual_fee REAL DEFAULT 0.00,
        default_rate_per_kg REAL DEFAULT 150.00,
        terms_and_conditions TEXT,
        auto_renew INTEGER DEFAULT 1,
        renewal_alert_sent INTEGER DEFAULT 0,
        signed_document_url TEXT,
        created_by_user_id INTEGER DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS PickupRequests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_number TEXT UNIQUE NOT NULL,
        client_id INTEGER NOT NULL,
        convention_id INTEGER DEFAULT NULL,
        status TEXT NOT NULL DEFAULT 'REQUESTED',
        urgency TEXT NOT NULL DEFAULT 'NORMAL',
        scheduled_date DATE NOT NULL,
        time_slot TEXT DEFAULT 'Morning (08:00 - 12:00)',
        waste_types_summary TEXT,
        estimated_containers_count INTEGER DEFAULT 1,
        estimated_weight_kg REAL DEFAULT 10.0,
        actual_containers_collected INTEGER DEFAULT 0,
        actual_weight_collected_kg REAL DEFAULT 0.0,
        assigned_driver_id INTEGER DEFAULT NULL,
        assigned_vehicle_id INTEGER DEFAULT NULL,
        completed_at TIMESTAMP DEFAULT NULL,
        client_notes TEXT,
        driver_notes TEXT,
        created_by_user_id INTEGER DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS BordereauxSuivi (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bsd_number TEXT UNIQUE NOT NULL,
        pickup_request_id INTEGER DEFAULT NULL,
        client_id INTEGER NOT NULL,
        waste_type_id INTEGER NOT NULL,
        container_type TEXT DEFAULT 'Boîte Jaune Rigide DASRI',
        containers_count INTEGER NOT NULL DEFAULT 1,
        gross_weight_kg REAL NOT NULL,
        tare_weight_kg REAL NOT NULL DEFAULT 0.00,
        net_weight_kg REAL NOT NULL,
        hazard_class TEXT DEFAULT 'DASRI - Classe 6.2',
        un_number TEXT DEFAULT 'UN 3291',
        driver_id INTEGER NOT NULL,
        vehicle_id INTEGER NOT NULL,
        pickup_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        client_signatory_name TEXT NOT NULL,
        client_signatory_title TEXT DEFAULT 'Responsable Hygiène / Laborantin',
        client_signature_data TEXT,
        driver_signature_data TEXT,
        treatment_facility_name TEXT DEFAULT 'EcoMed Incinérateur DASRI (+1200°C) - Jijel',
        treatment_facility_permit TEXT DEFAULT 'DEC-ENV-2024-18-0994',
        reception_datetime TIMESTAMP DEFAULT NULL,
        reception_weight_kg REAL DEFAULT NULL,
        reception_status TEXT NOT NULL DEFAULT 'IN_TRANSIT',
        status TEXT NOT NULL DEFAULT 'SIGNED_ON_SITE',
        is_treated INTEGER DEFAULT 0,
        treatment_batch_id INTEGER DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS WasteTreatmentBatches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        batch_number TEXT UNIQUE NOT NULL,
        incinerator_unit TEXT NOT NULL DEFAULT 'Pyrotec Dual-Chamber High-Temp Unit 1',
        start_datetime TIMESTAMP NOT NULL,
        end_datetime TIMESTAMP DEFAULT NULL,
        chamber_1_temp_celsius REAL NOT NULL DEFAULT 850.0,
        chamber_2_temp_celsius REAL NOT NULL DEFAULT 1200.0,
        total_input_weight_kg REAL NOT NULL,
        bottom_ash_weight_kg REAL DEFAULT NULL,
        fly_ash_weight_kg REAL DEFAULT NULL,
        fuel_consumed_liters REAL DEFAULT NULL,
        operator_user_id INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'COMPLETED',
        environmental_compliance_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS DestructionCertificates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        certificate_number TEXT UNIQUE NOT NULL,
        verification_hash TEXT UNIQUE NOT NULL,
        client_id INTEGER NOT NULL,
        treatment_batch_id INTEGER DEFAULT NULL,
        total_weight_kg REAL NOT NULL,
        waste_types_description TEXT NOT NULL,
        issue_date DATE NOT NULL,
        treatment_date DATE NOT NULL,
        director_signatory_name TEXT DEFAULT 'د. محمد الأمين بن عيسى (المدير التقني)',
        environmental_officer_name TEXT DEFAULT 'م. أحمد قاسمي (مسؤول المراقبة البيئية)',
        official_seal_url TEXT,
        qr_code_data_uri TEXT,
        pdf_storage_path TEXT,
        is_verified_publicly INTEGER DEFAULT 0,
        public_verification_count INTEGER DEFAULT 0,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS Invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_number TEXT UNIQUE NOT NULL,
        client_id INTEGER NOT NULL,
        convention_id INTEGER DEFAULT NULL,
        billing_period_start DATE NOT NULL,
        billing_period_end DATE NOT NULL,
        invoice_date DATE NOT NULL,
        due_date DATE NOT NULL,
        subtotal_ht REAL NOT NULL DEFAULT 0.00,
        tax_rate_tva REAL NOT NULL DEFAULT 19.00,
        tax_amount_tva REAL NOT NULL DEFAULT 0.00,
        total_amount_ttc REAL NOT NULL DEFAULT 0.00,
        amount_paid REAL NOT NULL DEFAULT 0.00,
        outstanding_balance REAL NOT NULL DEFAULT 0.00,
        status TEXT NOT NULL DEFAULT 'ISSUED',
        pdf_url TEXT,
        notes TEXT,
        created_by_user_id INTEGER DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS InvoiceItems (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL,
        bsd_id INTEGER DEFAULT NULL,
        description TEXT NOT NULL,
        waste_type_id INTEGER DEFAULT NULL,
        quantity_kg REAL NOT NULL DEFAULT 1.00,
        unit_price REAL NOT NULL DEFAULT 150.00,
        total_price REAL NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (invoice_id) REFERENCES Invoices(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS Payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        payment_number TEXT UNIQUE NOT NULL,
        client_id INTEGER NOT NULL,
        invoice_id INTEGER DEFAULT NULL,
        payment_date DATE NOT NULL,
        amount REAL NOT NULL,
        payment_method TEXT NOT NULL DEFAULT 'BANK_TRANSFER',
        transaction_reference TEXT,
        receipt_number TEXT,
        notes TEXT,
        recorded_by_user_id INTEGER DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS ClientLedger (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id INTEGER NOT NULL,
        transaction_type TEXT NOT NULL,
        reference_id INTEGER DEFAULT NULL,
        reference_number TEXT NOT NULL,
        debit REAL NOT NULL DEFAULT 0.00,
        credit REAL NOT NULL DEFAULT 0.00,
        running_balance REAL NOT NULL DEFAULT 0.00,
        transaction_date DATE NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES Clients(id) ON DELETE CASCADE
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS AuditLogs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER DEFAULT NULL,
        action TEXT NOT NULL,
        resource_type TEXT NOT NULL,
        resource_id INTEGER DEFAULT NULL,
        details TEXT DEFAULT NULL,
        ip_address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """
]

SQLITE_SEED_QUERIES = [
    """
    INSERT OR IGNORE INTO WasteTypes (id, code, name_ar, name_fr, hazard_level, base_rate_per_kg, requires_special_handling, un_code, recommended_container, description) VALUES
    (1, 'DASRI_SHARPS', 'نفايات حادة ومعدية (إبر ومشارط)', 'Déchets Piquants / Coupants / Tranchants', 'HIGH', 160.00, 1, 'UN 3291', 'Boîte de Sécurité Rigide Jaune', 'الإبر والمشارط والأدوات الحادة المستخدمة في الفحوصات والعمليات'),
    (2, 'DASRI_INFECTIOUS', 'نفايات معدية وعلاجية (أكياس صفراء)', 'Déchets Mous Infectieux (Sacs Jaunes)', 'HIGH', 140.00, 0, 'UN 3291', 'Sacs Jaunes Réglementaires 50L/100L', 'الشاش، الضمادات، القفازات، وأنابيب التحاليل الطبية الملوثة'),
    (3, 'EXPIRED_PHARMA', 'أدوية ومستحضرات منتهية الصلاحية', 'Médicaments et Produits Périmés', 'MEDIUM', 180.00, 1, 'UN 3243', 'Conteneurs Rigides avec Scellé', 'الأدوية واللقاحات والمستحضرات الصيدلانية التالفة أو منتهية الصلاحية'),
    (4, 'LAB_CHEMICAL', 'نفايات كيميائية ومخبرية وكواشف', 'Réactifs et Produits Chimiques de Labo', 'EXTREME', 250.00, 1, 'UN 2922', 'Fûts et Bidons Spéciaux Homologués', 'المحاليل الكيميائية والكواشف المخبرية المستعملة في التحاليل الطبية');
    """,
    """
    INSERT OR IGNORE INTO PricingPlans (id, code, name_ar, name_fr, billing_frequency, min_monthly_fee, included_kg_per_month, extra_kg_rate, description) VALUES
    (1, 'PLAN_PER_KG', 'دفع بحسب الوزن الفعلي (بالكيلوغرام)', 'Paiement au Poids Réel (Tarif Standard)', 'PER_PICKUP', 0.00, 0.00, 150.00, 'حساب التكلفة مباشرة بناءً على الوزن المقاس في الميدان لحظة الاستلام'),
    (2, 'PLAN_CLINIC_MONTHLY', 'اشتراك شهري للعيادات والمخابر', 'Abonnement Mensuel Cliniques & Labos', 'MONTHLY', 12000.00, 80.00, 130.00, 'يشمل 80 كغ شهرياً مع زيارات دورية منتظمة وسعر مخفض للكيلوغرامات الإضافية');
    """,
    """
    INSERT OR IGNORE INTO Vehicles (id, plate_number, make_model, capacity_kg, permit_number, is_refrigerated, status, notes) VALUES
    (1, '01452-124-18', 'Renault Master Fourgon Isotherme', 1800.00, 'AGR-LOG-18-0045', 1, 'AVAILABLE', 'مجهزة بحجرة عازلة معقمة وميزان إلكتروني معاير'),
    (2, '03891-122-18', 'Iveco Daily Benne Fermée Étanchée', 3500.00, 'AGR-LOG-18-0089', 0, 'AVAILABLE', 'مخصصة للجمع عالي الحجم من المراكز الاستشفائية الكبرى');
    """,
    """
    INSERT OR IGNORE INTO Clients (id, client_code, facility_name, facility_type, director_name, phone, email, address, city, state_wilaya, account_balance, is_active) VALUES
    (1, 'LAB-JIJ-001', 'مخبر الشفاء للتحاليل الطبية والبيولوجية', 'LABORATORY', 'د. سمير بن عيسى', '0550112233', 'contact@labchifa.dz', 'شارع فلسطين، وسط المدينة', 'جيجل', 'Jijel', 24000.00, 1),
    (2, 'CLN-JIJ-002', 'عيادة النور للجراحة التخصصية', 'CLINIC', 'د. كريم بلقاسم', '0550445566', 'contact@cliniquenoor.dz', 'حي العقيد لطفي، المجمع الطبي', 'جيجل', 'Jijel', 0.00, 1);
    """,
    """
    INSERT OR IGNORE INTO Conventions (id, convention_number, client_id, start_date, end_date, pricing_plan_id, status) VALUES
    (1, 'CONV-2026-LAB-01', 1, '2026-01-01', '2026-12-31', 2, 'ACTIVE');
    """
]
