package com.atmosense.repository;

import com.atmosense.model.SimulationResult;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public class SimulationRepository {

    private final JdbcTemplate jdbcTemplate;

    public SimulationRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void save(SimulationResult result) {
        String sql = "INSERT INTO simulation_history (timestamp, x, y, z, A, k, m, concentration, dCdx, dCdy, dCdz, gradientMag, interpretation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        jdbcTemplate.update(sql,
                result.getTimestamp().toString(),
                result.getX(), result.getY(), result.getZ(),
                result.getA(), result.getK(), result.getM(),
                result.getConcentration(),
                result.getdCdx(), result.getdCdy(), result.getdCdz(),
                result.getGradientMag(),
                result.getInterpretation());
    }

    public List<SimulationResult> findAllOrderByTimestampDesc() {
        String sql = "SELECT * FROM simulation_history ORDER BY timestamp DESC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> toSimulationResult(rs));
    }

    private SimulationResult toSimulationResult(ResultSet rs) throws SQLException {
        SimulationResult result = new SimulationResult();
        result.setId(rs.getLong("id"));
        result.setTimestamp(LocalDateTime.parse(rs.getString("timestamp")));
        result.setX(rs.getDouble("x"));
        result.setY(rs.getDouble("y"));
        result.setZ(rs.getDouble("z"));
        result.setA(rs.getDouble("A"));
        result.setK(rs.getDouble("k"));
        result.setM(rs.getDouble("m"));
        result.setConcentration(rs.getDouble("concentration"));
        result.setdCdx(rs.getDouble("dCdx"));
        result.setdCdy(rs.getDouble("dCdy"));
        result.setdCdz(rs.getDouble("dCdz"));
        result.setGradientMag(rs.getDouble("gradientMag"));
        result.setInterpretation(rs.getString("interpretation"));
        return result;
    }
}
