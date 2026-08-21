"""
database/base/views_indexes.py
------------------------------
تعريف الـ Views والـ Indexes عالية الأداء لتسريع التقارير والاستعلامات
وتسهيل الوصول إلى الإحصائيات الحيوية للوحة التحكم والامتثال القانوني.
"""

VIEW_QUERIES = [
    # 1. عرض تفصيلي شامل لطلبات الجمع واستمارات التتبع
    """
    CREATE OR REPLACE VIEW v_pickup_manifest_details AS
    SELECT 
        pr.id AS request_id,
        pr.request_number,
        pr.status AS pickup_status,
        pr.urgency,
        pr.scheduled_date,
        pr.estimated_weight_kg,
        pr.actual_weight_kg,
        c.id AS client_id,
        c.client_code,
        c.facility_name,
        c.facility_type,
        c.city,
        c.phone AS client_phone,
        u.id AS driver_id,
        u.full_name AS driver_name,
        v.plate_number AS vehicle_plate,
        bsd.id AS bsd_id,
        bsd.bsd_number,
        bsd.certified_weight_kg,
        bsd.containers_count,
        bsd.packaging_type,
        bsd.client_supervisor_name,
        bsd.status AS bsd_status,
        wt.name_ar AS waste_type_name_ar,
        wt.name_fr AS waste_type_name_fr,
        pr.created_at AS request_created_at
    FROM PickupRequests pr
    JOIN Clients c ON pr.client_id = c.id
    LEFT JOIN Users u ON pr.assigned_driver_id = u.id
    LEFT JOIN Vehicles v ON pr.assigned_vehicle_id = v.id
    LEFT JOIN BordereauxSuivi bsd ON bsd.pickup_request_id = pr.id
    LEFT JOIN WasteTypes wt ON bsd.waste_type_id = wt.id;
    """,

    # 2. عرض ملخص امتثال العميل والعقود السارية
    """
    CREATE OR REPLACE VIEW v_client_compliance_overview AS
    SELECT 
        c.id AS client_id,
        c.client_code,
        c.facility_name,
        c.facility_type,
        c.director_name,
        c.phone,
        c.city,
        c.is_active,
        c.account_balance,
        conv.convention_number,
        conv.status AS convention_status,
        conv.start_date AS convention_start,
        conv.end_date AS convention_end,
        DATEDIFF(conv.end_date, CURRENT_DATE()) AS days_until_expiration,
        COUNT(DISTINCT bsd.id) AS total_bsd_count,
        COALESCE(SUM(bsd.certified_weight_kg), 0.00) AS total_weight_collected_kg,
        COUNT(DISTINCT cert.id) AS total_certificates_issued
    FROM Clients c
    LEFT JOIN Conventions conv ON conv.client_id = c.id AND conv.status IN ('ACTIVE', 'EXPIRING_SOON')
    LEFT JOIN BordereauxSuivi bsd ON bsd.client_id = c.id
    LEFT JOIN DestructionCertificates cert ON cert.client_id = c.id
    GROUP BY c.id, conv.id;
    """,

    # 3. عرض إحصائيات المحرقة اليومية والشهرية
    """
    CREATE OR REPLACE VIEW v_incineration_daily_stats AS
    SELECT 
        DATE(tb.start_time) AS operation_date,
        COUNT(tb.id) AS batches_count,
        SUM(tb.total_waste_weight_kg) AS total_incinerated_weight_kg,
        SUM(tb.bottom_ash_weight_kg) AS total_bottom_ash_kg,
        SUM(tb.fuel_consumed_liters) AS total_fuel_liters,
        AVG(tb.primary_chamber_avg_temp) AS avg_primary_temp,
        AVG(tb.secondary_chamber_avg_temp) AS avg_secondary_temp
    FROM TreatmentBatches tb
    WHERE tb.status = 'COMPLETED'
    GROUP BY DATE(tb.start_time)
    ORDER BY operation_date DESC;
    """,

    # 4. عرض كشف الحساب المالي المجمع لكل عميل
    """
    CREATE OR REPLACE VIEW v_client_financial_balance AS
    SELECT 
        c.id AS client_id,
        c.client_code,
        c.facility_name,
        c.account_balance,
        COUNT(DISTINCT inv.id) AS total_invoices_count,
        COALESCE(SUM(inv.total_ttc), 0.00) AS total_invoiced_ttc,
        COALESCE(SUM(inv.paid_amount), 0.00) AS total_paid_amount,
        COALESCE(SUM(inv.balance_due), 0.00) AS total_pending_due
    FROM Clients c
    LEFT JOIN Invoices inv ON inv.client_id = c.id AND inv.status != 'CANCELLED'
    GROUP BY c.id;
    """
]

INDEX_QUERIES = [
    "CREATE INDEX idx_users_role_active ON Users(role, is_active);",
    "CREATE INDEX idx_users_client_id ON Users(client_id);",
    "CREATE INDEX idx_clients_city_type ON Clients(city, facility_type);",
    "CREATE INDEX idx_clients_code ON Clients(client_code);",
    "CREATE INDEX idx_conventions_status_dates ON Conventions(status, end_date);",
    "CREATE INDEX idx_conventions_client ON Conventions(client_id);",
    "CREATE INDEX idx_pickups_status_date ON PickupRequests(status, scheduled_date);",
    "CREATE INDEX idx_pickups_client ON PickupRequests(client_id);",
    "CREATE INDEX idx_pickups_driver ON PickupRequests(assigned_driver_id);",
    "CREATE INDEX idx_bsd_number ON BordereauxSuivi(bsd_number);",
    "CREATE INDEX idx_bsd_client_date ON BordereauxSuivi(client_id, pickup_datetime);",
    "CREATE INDEX idx_bsd_driver ON BordereauxSuivi(driver_id);",
    "CREATE INDEX idx_treatment_status_date ON TreatmentBatches(status, start_time);",
    "CREATE INDEX idx_certificates_token ON DestructionCertificates(verification_token);",
    "CREATE INDEX idx_certificates_client ON DestructionCertificates(client_id);",
    "CREATE INDEX idx_invoices_status_due ON Invoices(status, due_date);",
    "CREATE INDEX idx_invoices_client ON Invoices(client_id);",
    "CREATE INDEX idx_payments_client ON Payments(client_id);",
    "CREATE INDEX idx_ledger_client_date ON ClientLedger(client_id, transaction_date);",
    "CREATE INDEX idx_quotes_status ON PublicQuotes(status);",
]
