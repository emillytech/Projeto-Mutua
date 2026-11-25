-- Selecione o schema explicitamente no cliente, confira o destino e execute sem --force.
-- Execute uma sessão de migração por vez. Consulte o adendo para backup e recuperação.
DROP PROCEDURE IF EXISTS mutua_v53_etapa117_habilidades;
DELIMITER //
CREATE PROCEDURE mutua_v53_etapa117_habilidades()
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = IF(@@lower_case_table_names = 0, 'USUARIO', 'usuario')
          AND COLUMN_NAME = 'habilidades'
    ) THEN
        ALTER TABLE USUARIO ADD COLUMN habilidades VARCHAR(300) NULL;
    ELSEIF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = IF(@@lower_case_table_names = 0, 'USUARIO', 'usuario')
          AND COLUMN_NAME = 'habilidades' AND DATA_TYPE = 'varchar' AND CHARACTER_MAXIMUM_LENGTH = 300
          AND IS_NULLABLE = 'YES' AND COLUMN_DEFAULT IS NULL AND EXTRA = ''
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Coluna USUARIO.habilidades incompatível. Revise o schema.';
    END IF;
END//
DELIMITER ;
CALL mutua_v53_etapa117_habilidades();
DROP PROCEDURE mutua_v53_etapa117_habilidades;
