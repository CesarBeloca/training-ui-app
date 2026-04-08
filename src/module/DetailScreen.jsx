import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Spinner, Button, Row, Col } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { DateTime } from 'asab_webui_components';
import { ArrowLeft } from 'react-bootstrap-icons';

export function DetailScreen() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const res = await fetch(`https://devtest.teskalabs.com/detail/${id}`);
                const json = await res.json();
                setDetail(json);
            } catch (error) {
                console.log("Detail fetch failed", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    if (loading) return <Container className="mt-5 text-center"><Spinner /></Container>;
    if (!detail) return <Container>{t('Detail|NotFound')}</Container>;

    const leftFields = ['id', 'username', 'email', 'address'];
    const rightFields = ['phone_number', 'ip_address', 'mac_address', 'created', 'last_sign_in'];

    // Helper to get translation key for each field
    const fieldKey = (field) => `Detail|${field.charAt(0).toUpperCase() + field.slice(1)}`;
    // Special mapping for some fields
    const fieldLabelKey = (field) => {
        switch(field) {
            case 'last_sign_in': return 'Detail|LastSignIn';
            case 'phone_number': return 'Detail|PhoneNumber';
            case 'ip_address': return 'Detail|IpAddress';
            case 'mac_address': return 'Detail|MacAddress';
            default: return `Detail|${field.charAt(0).toUpperCase() + field.slice(1)}`;
        }
    };

    const renderValue = (key, value) => {
        if (value === undefined || value === null) return '—';
        if (key === 'created' || key === 'last_sign_in') return <DateTime value={value * 1000} />;
        return value;
    };

    return (
        <Container className="mt-3">
            <Button color="link" onClick={() => navigate("/")} className="mb-3">
                <ArrowLeft /> {t('Detail|Back')}
            </Button>
            <div className="card">
                <div className="card-header"><h5>{t('Detail|Title')} #{id}</h5></div>
                <div className="card-body">
                    <Row>
                        <Col md={6}>
                            {leftFields.map(key => (
                                <div key={key} className="mb-2">
                                    <strong>{t(fieldLabelKey(key))}:</strong> {renderValue(key, detail[key])}
                                </div>
                            ))}
                        </Col>
                        <Col md={6}>
                            {rightFields.map(key => (
                                <div key={key} className="mb-2">
                                    <strong>{t(fieldLabelKey(key))}:</strong> {renderValue(key, detail[key])}
                                </div>
                            ))}
                        </Col>
                    </Row>
                </div>
            </div>
        </Container>
    );
}
