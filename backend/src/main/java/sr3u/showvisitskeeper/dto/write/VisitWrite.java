package sr3u.showvisitskeeper.dto.write;

import lombok.Builder;
import lombok.Getter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;
import sr3u.showvisitskeeper.util.Text;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VisitWrite {
    private LocalDate date;

    private UUID venueId;

    private UUID conductorId;

    private Set<UUID> productionIds;

    private Set<UUID> attendeeIds;

    private Set<UUID> artistIds;

    private BigDecimal ticketPrice;

    private String notes;

    public String getNotes() {
        return Text.nullIfBlank(notes);
    }
}
